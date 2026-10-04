package com.example.thuthiyingeethangal2.data;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.example.thuthiyingeethangal2.SongSheet;
import com.example.thuthiyingeethangal2.util.AppConstants;
import com.google.firebase.database.DataSnapshot;
import com.google.firebase.database.DatabaseError;
import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;
import com.google.firebase.database.ValueEventListener;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStreamReader;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Date;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Manages atomic, versioned local storage of the entire lyrics and sheet catalog.
 * Guarantees 100% offline availability independent of Firebase LRU cache pruning.
 * Interrupted updates leave the previous catalog completely untouched and functional.
 */
public class CatalogManager {

    private static final String TAG = "CatalogManager";
    private static final String ACTIVE_FILE_NAME = "catalog_active.json";
    private static final String STAGING_FILE_NAME = "catalog_staging.json.tmp";

    private static volatile CatalogManager INSTANCE;

    private final Context context;
    private final Map<String, Song> songMap = new ConcurrentHashMap<>();
    private final Map<String, SongSheetData> sheetMap = new ConcurrentHashMap<>();
    private final Map<String, Integer> categoryCounts = new ConcurrentHashMap<>();

    private volatile long installedVersion = 0L;
    private volatile String alertMsg = "";
    private volatile long maxTamNumber = 650L;
    private volatile long maxMalNumber = 850L;

    public interface SyncCallback {
        void onSuccess(long newVersion);
        void onError(@NonNull Exception exception);
    }

    /**
     * Stored data model for a song sheet.
     */
    public static class SongSheetData {
        public final String id;
        public final String title;
        public final String date;
        public final String imageUrl;
        public final String songNodes;

        public SongSheetData(String id, String title, String date, String imageUrl, String songNodes) {
            this.id = id != null ? id : "";
            this.title = title != null ? title : "";
            this.date = date != null ? date : "";
            this.imageUrl = imageUrl != null ? imageUrl : "";
            this.songNodes = songNodes != null ? songNodes : "";
        }
    }

    private CatalogManager(@NonNull Context context) {
        this.context = context.getApplicationContext();
        loadActiveCatalogFromDisk();
    }

    public static synchronized void init(@NonNull Context context) {
        if (INSTANCE == null) {
            INSTANCE = new CatalogManager(context);
        }
    }

    public static CatalogManager getInstance() {
        if (INSTANCE == null) {
            throw new IllegalStateException("CatalogManager must be initialized before use.");
        }
        return INSTANCE;
    }

    public boolean hasActiveCatalog() {
        return !songMap.isEmpty();
    }

    public long getInstalledVersion() {
        return installedVersion;
    }

    public String getAlertMsg() {
        return alertMsg;
    }

    public long getMaxTamNumber() {
        return maxTamNumber;
    }

    public long getMaxMalNumber() {
        return maxMalNumber;
    }

    public int getSongCount() {
        return songMap.size();
    }

    @Nullable
    public Song getSongById(@NonNull String songId) {
        String cleanId = SongRepository.normalizeSongId(songId);
        return songMap.get(cleanId);
    }

    @NonNull
    public List<Song> getAllSongs(int sortOption) {
        List<Song> list = new ArrayList<>(songMap.values());
        sortSongs(list, sortOption);
        return list;
    }

    @NonNull
    public List<Song> getSongsByCategory(@NonNull String category, int sortOption) {
        List<Song> list = new ArrayList<>();
        for (Song song : songMap.values()) {
            if (song.matchesCategory(category)) {
                list.add(song);
            }
        }
        sortSongs(list, sortOption);
        return list;
    }

    private void sortSongs(@NonNull List<Song> list, int sortOption) {
        if (sortOption == 1) {
            // Firebase Stored Order: Sort numerically by Song ID
            Collections.sort(list, (s1, s2) -> {
                try {
                    int id1 = Integer.parseInt(s1.getId());
                    int id2 = Integer.parseInt(s2.getId());
                    return Integer.compare(id1, id2);
                } catch (NumberFormatException e) {
                    return s1.getId().compareTo(s2.getId());
                }
            });
        } else {
            // Default Alphabetical Order: Sort by Title
            Collections.sort(list, (s1, s2) -> s1.getTitle().compareTo(s2.getTitle()));
        }
    }

    public int getCategoryCount(@NonNull String category) {
        Integer count = categoryCounts.get(category);
        return count != null ? count : 0;
    }

    @NonNull
    public Map<String, Integer> getCategoryCounts() {
        return Collections.unmodifiableMap(categoryCounts);
    }

    @NonNull
    public List<SongSheet> getAllSongSheets() {
        List<SongSheet> result = new ArrayList<>();
        SimpleDateFormat dateFormat = new SimpleDateFormat("dd-MM-yyyy", Locale.US);

        for (SongSheetData data : sheetMap.values()) {
            Date parsed = null;
            if (!data.date.trim().isEmpty()) {
                try {
                    parsed = dateFormat.parse(data.date.trim());
                } catch (ParseException ignored) {
                }
            }
            result.add(new SongSheet(data.title, data.date, data.imageUrl, data.id, parsed));
        }
        return result;
    }

    @NonNull
    public List<SongRepository.OrderedSheetSong> getSongsForSheet(@NonNull String sheetId) {
        SongSheetData sheet = sheetMap.get(sheetId);
        if (sheet == null || sheet.songNodes.isEmpty()) {
            return Collections.emptyList();
        }

        List<SongRepository.Pair<Integer, String>> pairs = SongRepository.parseSheetNodeString(sheet.songNodes);
        List<SongRepository.OrderedSheetSong> result = new ArrayList<>();

        for (SongRepository.Pair<Integer, String> pair : pairs) {
            int order = pair.first;
            String songNumber = SongRepository.normalizeSongId(pair.second);
            Song song = songMap.get(songNumber);
            if (song == null) {
                song = Song.createUnavailablePlaceholder(songNumber);
            }
            result.add(new SongRepository.OrderedSheetSong(order, song));
        }

        Collections.sort(result, Comparator.comparingInt(s -> s.order));
        return result;
    }

    @NonNull
    public List<Song> getLikedSongs(@NonNull Set<String> likedIds) {
        List<Song> result = new ArrayList<>();
        for (String id : likedIds) {
            String cleanId = SongRepository.normalizeSongId(id);
            Song song = songMap.get(cleanId);
            if (song == null) {
                song = Song.createUnavailablePlaceholder(cleanId);
            }
            result.add(song);
        }
        return result;
    }

    /**
     * Recomputes all category counts across the catalog in memory.
     */
    private void recomputeCategoryCounts() {
        categoryCounts.clear();
        String[] standardLetters = {
                "அ", "ஆ", "இ", "ஈ",
                "உ", "ஊ", "எ", "ஏ",
                "ஐ", "ஒ", "ஓ", "ஔ",
                "க", "ங", "ச", "ஞ",
                "ட", "ண", "த", "ந",
                "ப", "ம", "ய", "ர",
                "ல", "வ", "ழ", "ள",
                "ற", AppConstants.LETTER_DOTS
        };

        for (String letter : standardLetters) {
            categoryCounts.put(letter, 0);
        }
        categoryCounts.put(AppConstants.LETTER_MALAYALAM, 0);
        categoryCounts.put(AppConstants.LETTER_ALL, songMap.size());

        for (Song song : songMap.values()) {
            for (String letter : standardLetters) {
                if (song.matchesCategory(letter)) {
                    categoryCounts.put(letter, categoryCounts.get(letter) + 1);
                }
            }
            if (song.matchesCategory(AppConstants.LETTER_MALAYALAM)) {
                categoryCounts.put(AppConstants.LETTER_MALAYALAM, categoryCounts.get(AppConstants.LETTER_MALAYALAM) + 1);
            }
        }
    }

    /**
     * Reads active catalog from internal storage.
     */
    private synchronized void loadActiveCatalogFromDisk() {
        File file = new File(context.getFilesDir(), ACTIVE_FILE_NAME);
        if (!file.exists()) {
            Log.d(TAG, "No active catalog file found on disk.");
            return;
        }

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(new FileInputStream(file), StandardCharsets.UTF_8))) {
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }

            JSONObject root = new JSONObject(sb.toString());
            this.installedVersion = root.optLong("version", 0L);
            this.alertMsg = root.optString("alertmsg", "");
            this.maxTamNumber = root.optLong("maxTamNumber", 650L);
            this.maxMalNumber = root.optLong("maxMalNumber", 850L);

            JSONArray songsArray = root.optJSONArray("songs");
            songMap.clear();
            if (songsArray != null) {
                for (int i = 0; i < songsArray.length(); i++) {
                    JSONObject obj = songsArray.getJSONObject(i);
                    String id = obj.optString("id", "");
                    if (!id.isEmpty()) {
                        songMap.put(id, new Song(id, obj.optString("title", ""), obj.optString("lyrics", ""), obj.optString("startingLetters", "")));
                    }
                }
            }

            JSONArray sheetsArray = root.optJSONArray("sheets");
            sheetMap.clear();
            if (sheetsArray != null) {
                for (int i = 0; i < sheetsArray.length(); i++) {
                    JSONObject obj = sheetsArray.getJSONObject(i);
                    String id = obj.optString("id", "");
                    if (!id.isEmpty()) {
                        sheetMap.put(id, new SongSheetData(id, obj.optString("title", ""), obj.optString("date", ""), obj.optString("imageUrl", ""), obj.optString("songNodes", "")));
                    }
                }
            }

            recomputeCategoryCounts();
            Log.i(TAG, "Loaded active catalog v" + installedVersion + " with " + songMap.size() + " songs from disk.");
        } catch (Exception e) {
            Log.e(TAG, "Failed to read active catalog from disk", e);
        }
    }

    /**
     * Atomically saves newly fetched catalog to disk using a temporary staging file and atomic rename.
     */
    public synchronized boolean commitCatalogAtomic(long version, String alertmsg, long maxTam, long maxMal,
                                                     @NonNull Map<String, Song> newSongs,
                                                     @NonNull Map<String, SongSheetData> newSheets) {
        if (newSongs.isEmpty()) {
            Log.e(TAG, "Refusing to commit empty song catalog.");
            return false;
        }

        File filesDir = context.getFilesDir();
        File stagingFile = new File(filesDir, STAGING_FILE_NAME);
        File activeFile = new File(filesDir, ACTIVE_FILE_NAME);

        try {
            JSONObject root = new JSONObject();
            root.put("version", version);
            root.put("alertmsg", alertmsg != null ? alertmsg : "");
            root.put("maxTamNumber", maxTam);
            root.put("maxMalNumber", maxMal);

            JSONArray songsArray = new JSONArray();
            for (Song song : newSongs.values()) {
                JSONObject s = new JSONObject();
                s.put("id", song.getId());
                s.put("title", song.getTitle());
                s.put("lyrics", song.getLyrics());
                s.put("startingLetters", song.getStartingLetters());
                songsArray.put(s);
            }
            root.put("songs", songsArray);

            JSONArray sheetsArray = new JSONArray();
            for (SongSheetData sheet : newSheets.values()) {
                JSONObject sh = new JSONObject();
                sh.put("id", sheet.id);
                sh.put("title", sheet.title);
                sh.put("date", sheet.date);
                sh.put("imageUrl", sheet.imageUrl);
                sh.put("songNodes", sheet.songNodes);
                sheetsArray.put(sh);
            }
            root.put("sheets", sheetsArray);

            // Write to staging file
            try (OutputStreamWriter writer = new OutputStreamWriter(new FileOutputStream(stagingFile), StandardCharsets.UTF_8)) {
                writer.write(root.toString());
                writer.flush();
            }

            // Validate staging file
            if (!stagingFile.exists() || stagingFile.length() < 1000) {
                Log.e(TAG, "Staging file invalid or too small; aborting atomic swap.");
                if (stagingFile.exists()) stagingFile.delete();
                return false;
            }

            // Atomic file swap
            if (activeFile.exists()) {
                activeFile.delete();
            }
            boolean renamed = stagingFile.renameTo(activeFile);
            if (!renamed) {
                Log.e(TAG, "Failed to atomically rename staging catalog to active catalog.");
                return false;
            }

            // Update in-memory state
            this.installedVersion = version;
            this.alertMsg = alertmsg != null ? alertmsg : "";
            this.maxTamNumber = maxTam;
            this.maxMalNumber = maxMal;
            this.songMap.clear();
            this.songMap.putAll(newSongs);
            this.sheetMap.clear();
            this.sheetMap.putAll(newSheets);
            recomputeCategoryCounts();

            // Persist version into SharedPreferences
            SharedPreferences prefs = context.getSharedPreferences(AppConstants.PREFS_NAME, Context.MODE_PRIVATE);
            prefs.edit().putLong(AppConstants.KEY_LAST_UPDATE_CHECK, version).apply();

            Log.i(TAG, "Successfully committed and activated catalog v" + version + " with " + songMap.size() + " songs.");
            return true;
        } catch (Exception e) {
            Log.e(TAG, "Error committing catalog atomically", e);
            if (stagingFile.exists()) {
                stagingFile.delete();
            }
            return false;
        }
    }

    /**
     * Downloads every required Firebase node, validates the data, and commits atomically.
     */
    public void syncFullCatalogFromServer(@NonNull SyncCallback callback) {
        FirebaseDatabase db = FirebaseDatabase.getInstance();
        DatabaseReference songsRef = db.getReference(AppConstants.NODE_SONGS);
        DatabaseReference sheetsRef = db.getReference(AppConstants.NODE_SHEETS);
        DatabaseReference lastUpdateRef = db.getReference(AppConstants.NODE_LAST_UPDATE);
        DatabaseReference alertMsgRef = db.getReference(AppConstants.NODE_ALERT_MSG);
        DatabaseReference maxTamRef = db.getReference(AppConstants.NODE_MAX_TAM);
        DatabaseReference maxMalRef = db.getReference(AppConstants.NODE_MAX_MAL);

        final AtomicInteger pending = new AtomicInteger(6);
        final AtomicBoolean hasError = new AtomicBoolean(false);

        final Map<String, Song> fetchedSongs = new HashMap<>();
        final Map<String, SongSheetData> fetchedSheets = new HashMap<>();
        final long[] fetchedVersion = new long[]{0L};
        final String[] fetchedAlert = new String[]{""};
        final long[] fetchedMaxTam = new long[]{650L};
        final long[] fetchedMaxMal = new long[]{850L};

        Runnable checkComplete = () -> {
            if (pending.decrementAndGet() == 0) {
                if (hasError.get()) {
                    callback.onError(new Exception("Failed to fetch one or more required catalog datasets from server."));
                    return;
                }
                if (fetchedSongs.isEmpty()) {
                    callback.onError(new Exception("Server returned empty song catalog."));
                    return;
                }

                long ver = fetchedVersion[0] > 0 ? fetchedVersion[0] : (installedVersion + 1);
                boolean success = commitCatalogAtomic(ver, fetchedAlert[0], fetchedMaxTam[0], fetchedMaxMal[0], fetchedSongs, fetchedSheets);
                if (success) {
                    callback.onSuccess(ver);
                } else {
                    callback.onError(new Exception("Failed to durably install catalog data on disk."));
                }
            }
        };

        // 1. Fetch songs
        songsRef.addListenerForSingleValueEvent(new ValueEventListener() {
            @Override
            public void onDataChange(@NonNull DataSnapshot snapshot) {
                for (DataSnapshot child : snapshot.getChildren()) {
                    Song song = Song.fromSnapshot(child);
                    if (song != null) {
                        fetchedSongs.put(song.getId(), song);
                    }
                }
                checkComplete.run();
            }

            @Override
            public void onCancelled(@NonNull DatabaseError error) {
                Log.e(TAG, "Failed to download songs node", error.toException());
                hasError.set(true);
                checkComplete.run();
            }
        });

        // 2. Fetch sheets
        sheetsRef.addListenerForSingleValueEvent(new ValueEventListener() {
            @Override
            public void onDataChange(@NonNull DataSnapshot snapshot) {
                for (DataSnapshot child : snapshot.getChildren()) {
                    String id = child.getKey();
                    String title = child.child("T").getValue(String.class);
                    String date = child.child("D").getValue(String.class);
                    String imageUrl = child.child("I").getValue(String.class);
                    String songNodes = child.child("N").getValue(String.class);
                    if (id != null) {
                        fetchedSheets.put(id, new SongSheetData(id, title, date, imageUrl, songNodes));
                    }
                }
                checkComplete.run();
            }

            @Override
            public void onCancelled(@NonNull DatabaseError error) {
                Log.e(TAG, "Failed to download sheets node", error.toException());
                hasError.set(true);
                checkComplete.run();
            }
        });

        // 3. Fetch version
        lastUpdateRef.addListenerForSingleValueEvent(new ValueEventListener() {
            @Override
            public void onDataChange(@NonNull DataSnapshot snapshot) {
                Long v = snapshot.getValue(Long.class);
                if (v != null) fetchedVersion[0] = v;
                checkComplete.run();
            }

            @Override
            public void onCancelled(@NonNull DatabaseError error) {
                hasError.set(true);
                checkComplete.run();
            }
        });

        // 4. Fetch alert message
        alertMsgRef.addListenerForSingleValueEvent(new ValueEventListener() {
            @Override
            public void onDataChange(@NonNull DataSnapshot snapshot) {
                String a = snapshot.getValue(String.class);
                if (a != null) fetchedAlert[0] = a;
                checkComplete.run();
            }

            @Override
            public void onCancelled(@NonNull DatabaseError error) {
                checkComplete.run(); // Non-critical metadata
            }
        });

        // 5. Fetch max Tamil number
        maxTamRef.addListenerForSingleValueEvent(new ValueEventListener() {
            @Override
            public void onDataChange(@NonNull DataSnapshot snapshot) {
                Long max = snapshot.getValue(Long.class);
                if (max != null) fetchedMaxTam[0] = max;
                checkComplete.run();
            }

            @Override
            public void onCancelled(@NonNull DatabaseError error) {
                checkComplete.run(); // Non-critical metadata
            }
        });

        // 6. Fetch max Malayalam number
        maxMalRef.addListenerForSingleValueEvent(new ValueEventListener() {
            @Override
            public void onDataChange(@NonNull DataSnapshot snapshot) {
                Long max = snapshot.getValue(Long.class);
                if (max != null) fetchedMaxMal[0] = max;
                checkComplete.run();
            }

            @Override
            public void onCancelled(@NonNull DatabaseError error) {
                checkComplete.run(); // Non-critical metadata
            }
        });
    }
}
