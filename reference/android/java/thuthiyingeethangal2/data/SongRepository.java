package com.example.thuthiyingeethangal2.data;

import android.content.Context;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.google.firebase.database.DataSnapshot;
import com.google.firebase.database.DatabaseError;
import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;
import com.google.firebase.database.ValueEventListener;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Central repository managing song data access.
 * Reads directly from the local durable CatalogManager when available,
 * eliminating N+1 queries and ensuring complete offline functionality.
 * Falls back to Firebase queries when the local catalog is uninitialized.
 */
public class SongRepository {

    private static final String TAG = "SongRepository";
    private static volatile SongRepository INSTANCE;

    private final FirebaseDatabase firebaseDatabase;
    private final DatabaseReference songsRef;
    private final DatabaseReference sheetsRef;

    private SongRepository(@NonNull Context context) {
        this.firebaseDatabase = FirebaseDatabase.getInstance();
        this.songsRef = firebaseDatabase.getReference("songs");
        this.sheetsRef = firebaseDatabase.getReference("sheets");
    }

    public static synchronized void init(@NonNull Context context) {
        CatalogManager.init(context);
        if (INSTANCE == null) {
            INSTANCE = new SongRepository(context.getApplicationContext());
        }
    }

    public static SongRepository getInstance() {
        if (INSTANCE == null) {
            throw new IllegalStateException("SongRepository must be initialized via init(Context) before use.");
        }
        return INSTANCE;
    }

    /**
     * Directly fetches a single song by its ID/number (e.g., "001", "299", "705").
     * Checks local catalog first before hitting network/cache.
     */
    public void getSongById(@NonNull String songId, @NonNull DataCallback<Song> callback) {
        String cleanId = normalizeSongId(songId);

        // Check local durable catalog first
        if (CatalogManager.getInstance().hasActiveCatalog()) {
            Song localSong = CatalogManager.getInstance().getSongById(cleanId);
            if (localSong != null) {
                callback.onSuccess(localSong);
                return;
            }
        }

        // Firebase fallback
        songsRef.child(cleanId).addListenerForSingleValueEvent(new ValueEventListener() {
            @Override
            public void onDataChange(@NonNull DataSnapshot snapshot) {
                if (snapshot.exists()) {
                    Song song = Song.fromSnapshot(snapshot);
                    if (song != null) {
                        callback.onSuccess(song);
                        return;
                    }
                }
                callback.onError(new Exception("Song with ID " + cleanId + " was not found."));
            }

            @Override
            public void onCancelled(@NonNull DatabaseError error) {
                Log.e(TAG, "Error loading song " + cleanId, error.toException());
                callback.onError(error.toException());
            }
        });
    }

    /**
     * Fallback lookup by song title using indexed query.
     */
    public void getSongByTitle(@NonNull String title, @NonNull DataCallback<Song> callback) {
        // Check local catalog
        if (CatalogManager.getInstance().hasActiveCatalog()) {
            for (Song song : CatalogManager.getInstance().getAllSongs(0)) {
                if (title.equalsIgnoreCase(song.getTitle())) {
                    callback.onSuccess(song);
                    return;
                }
            }
        }

        songsRef.orderByChild("T").equalTo(title).limitToFirst(1)
                .addListenerForSingleValueEvent(new ValueEventListener() {
                    @Override
                    public void onDataChange(@NonNull DataSnapshot snapshot) {
                        for (DataSnapshot child : snapshot.getChildren()) {
                            Song song = Song.fromSnapshot(child);
                            if (song != null) {
                                callback.onSuccess(song);
                                return;
                            }
                        }
                        callback.onError(new Exception("Song with title '" + title + "' was not found."));
                    }

                    @Override
                    public void onCancelled(@NonNull DatabaseError error) {
                        Log.e(TAG, "Error looking up song by title " + title, error.toException());
                        callback.onError(error.toException());
                    }
                });
    }

    /**
     * Fetches all songs filtered by the specified starting letter, "....", or "mal",
     * honoring the requested sort option (0: Alphabetical, 1: Firebase Stored Order by ID).
     */
    public void fetchSongsByLetter(@NonNull String letter, int sortOption, @NonNull DataCallback<List<Song>> callback) {
        if (CatalogManager.getInstance().hasActiveCatalog()) {
            List<Song> songs = CatalogManager.getInstance().getSongsByCategory(letter, sortOption);
            callback.onSuccess(songs);
            return;
        }

        // Fallback to Firebase
        songsRef.addListenerForSingleValueEvent(new ValueEventListener() {
            @Override
            public void onDataChange(@NonNull DataSnapshot snapshot) {
                List<Song> matchingSongs = new ArrayList<>();
                for (DataSnapshot child : snapshot.getChildren()) {
                    Song song = Song.fromSnapshot(child);
                    if (song != null && song.matchesCategory(letter)) {
                        matchingSongs.add(song);
                    }
                }
                sortSongList(matchingSongs, sortOption);
                callback.onSuccess(matchingSongs);
            }

            @Override
            public void onCancelled(@NonNull DatabaseError error) {
                Log.e(TAG, "Error fetching songs for letter " + letter, error.toException());
                callback.onError(error.toException());
            }
        });
    }

    public void fetchSongsByLetter(@NonNull String letter, @NonNull DataCallback<List<Song>> callback) {
        fetchSongsByLetter(letter, 0, callback);
    }

    /**
     * Fetches all songs across the catalog, honoring the requested sort option.
     */
    public void fetchAllSongs(int sortOption, @NonNull DataCallback<List<Song>> callback) {
        if (CatalogManager.getInstance().hasActiveCatalog()) {
            List<Song> allSongs = CatalogManager.getInstance().getAllSongs(sortOption);
            callback.onSuccess(allSongs);
            return;
        }

        songsRef.addListenerForSingleValueEvent(new ValueEventListener() {
            @Override
            public void onDataChange(@NonNull DataSnapshot snapshot) {
                List<Song> allSongs = new ArrayList<>();
                for (DataSnapshot child : snapshot.getChildren()) {
                    Song song = Song.fromSnapshot(child);
                    if (song != null) {
                        allSongs.add(song);
                    }
                }
                sortSongList(allSongs, sortOption);
                callback.onSuccess(allSongs);
            }

            @Override
            public void onCancelled(@NonNull DatabaseError error) {
                Log.e(TAG, "Error fetching all songs", error.toException());
                callback.onError(error.toException());
            }
        });
    }

    public void fetchAllSongs(@NonNull DataCallback<List<Song>> callback) {
        fetchAllSongs(0, callback);
    }

    private static void sortSongList(@NonNull List<Song> list, int sortOption) {
        if (sortOption == 1) {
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
            Collections.sort(list, (s1, s2) -> s1.getTitle().compareTo(s2.getTitle()));
        }
    }

    /**
     * Resolves multiple song lookups for a set of song IDs (Favorites).
     * Missing songs return an unavailable placeholder so the list never silently omits user data.
     */
    public void fetchLikedSongs(@NonNull Set<String> songIds, @NonNull DataCallback<List<Song>> callback) {
        if (songIds.isEmpty()) {
            callback.onSuccess(Collections.emptyList());
            return;
        }

        if (CatalogManager.getInstance().hasActiveCatalog()) {
            List<Song> songs = CatalogManager.getInstance().getLikedSongs(songIds);
            callback.onSuccess(songs);
            return;
        }

        // Firebase fallback with placeholder for missing songs
        final List<Song> resolvedSongs = Collections.synchronizedList(new ArrayList<>());
        final int total = songIds.size();
        final AtomicInteger completed = new AtomicInteger(0);

        for (String songId : songIds) {
            String cleanId = normalizeSongId(songId);
            songsRef.child(cleanId).addListenerForSingleValueEvent(new ValueEventListener() {
                @Override
                public void onDataChange(@NonNull DataSnapshot snapshot) {
                    Song song = null;
                    if (snapshot.exists()) {
                        song = Song.fromSnapshot(snapshot);
                    }
                    if (song == null) {
                        song = Song.createUnavailablePlaceholder(cleanId);
                    }
                    resolvedSongs.add(song);

                    if (completed.incrementAndGet() == total) {
                        callback.onSuccess(new ArrayList<>(resolvedSongs));
                    }
                }

                @Override
                public void onCancelled(@NonNull DatabaseError error) {
                    Log.w(TAG, "Failed to resolve favorite song ID: " + cleanId, error.toException());
                    resolvedSongs.add(Song.createUnavailablePlaceholder(cleanId));
                    if (completed.incrementAndGet() == total) {
                        callback.onSuccess(new ArrayList<>(resolvedSongs));
                    }
                }
            });
        }
    }

    /**
     * Ordered item container for song sheet rendering.
     */
    public static class OrderedSheetSong {
        public final int order;
        public final Song song;

        public OrderedSheetSong(int order, Song song) {
            this.order = order;
            this.song = song;
        }
    }

    /**
     * Fetches and resolves songs for a specific song sheet.
     */
    public void fetchSongsForSheet(@NonNull String sheetId, @NonNull DataCallback<List<OrderedSheetSong>> callback) {
        if (CatalogManager.getInstance().hasActiveCatalog()) {
            List<OrderedSheetSong> sheetSongs = CatalogManager.getInstance().getSongsForSheet(sheetId);
            if (!sheetSongs.isEmpty()) {
                callback.onSuccess(sheetSongs);
                return;
            }
        }

        // Firebase fallback
        sheetsRef.child(sheetId).addListenerForSingleValueEvent(new ValueEventListener() {
            @Override
            public void onDataChange(@NonNull DataSnapshot dataSnapshot) {
                String songNodes = dataSnapshot.child("N").getValue(String.class);
                if (songNodes == null || songNodes.trim().isEmpty()) {
                    callback.onSuccess(Collections.emptyList());
                    return;
                }

                List<Pair<Integer, String>> pairs = parseSheetNodeString(songNodes);
                if (pairs.isEmpty()) {
                    callback.onSuccess(Collections.emptyList());
                    return;
                }

                final int totalSongs = pairs.size();
                final AtomicInteger fetchedCount = new AtomicInteger(0);
                final List<OrderedSheetSong> sheetSongs = Collections.synchronizedList(new ArrayList<>());

                for (Pair<Integer, String> pair : pairs) {
                    final int order = pair.first;
                    final String songNumber = pair.second;
                    final String formattedId = normalizeSongId(songNumber);

                    songsRef.child(formattedId).addListenerForSingleValueEvent(new ValueEventListener() {
                        @Override
                        public void onDataChange(@NonNull DataSnapshot songSnapshot) {
                            Song song = null;
                            if (songSnapshot.exists()) {
                                song = Song.fromSnapshot(songSnapshot);
                            }
                            if (song == null) {
                                song = Song.createUnavailablePlaceholder(formattedId);
                            }
                            sheetSongs.add(new OrderedSheetSong(order, song));

                            if (fetchedCount.incrementAndGet() == totalSongs) {
                                Collections.sort(sheetSongs, Comparator.comparingInt(s -> s.order));
                                callback.onSuccess(new ArrayList<>(sheetSongs));
                            }
                        }

                        @Override
                        public void onCancelled(@NonNull DatabaseError error) {
                            Log.w(TAG, "Failed to load sheet song: " + formattedId, error.toException());
                            sheetSongs.add(new OrderedSheetSong(order, Song.createUnavailablePlaceholder(formattedId)));
                            if (fetchedCount.incrementAndGet() == totalSongs) {
                                Collections.sort(sheetSongs, Comparator.comparingInt(s -> s.order));
                                callback.onSuccess(new ArrayList<>(sheetSongs));
                            }
                        }
                    });
                }
            }

            @Override
            public void onCancelled(@NonNull DatabaseError error) {
                Log.e(TAG, "Failed to fetch sheet " + sheetId, error.toException());
                callback.onError(error.toException());
            }
        });
    }

    /**
     * Parses the sheet 'N' string e.g. "(1,5),(2,25)" into ordered pairs of (order, songNumber).
     */
    public static List<Pair<Integer, String>> parseSheetNodeString(@Nullable String raw) {
        List<Pair<Integer, String>> list = new ArrayList<>();
        if (raw == null || raw.trim().isEmpty()) {
            return list;
        }

        String cleaned = raw.trim();
        if (cleaned.startsWith("(") && cleaned.endsWith(")")) {
            cleaned = cleaned.substring(1, cleaned.length() - 1);
        }

        String[] pairs = cleaned.split("\\),\\(");
        for (String pair : pairs) {
            String[] parts = pair.split(",");
            if (parts.length == 2) {
                try {
                    int order = Integer.parseInt(parts[0].trim());
                    String number = parts[1].trim();
                    list.add(new Pair<>(order, number));
                } catch (NumberFormatException ignored) {
                }
            }
        }
        return list;
    }

    /**
     * Normalizes song ID to 3 digits minimum if numeric (e.g. "5" -> "005", "42" -> "042").
     */
    @NonNull
    public static String normalizeSongId(@NonNull String rawId) {
        String trimmed = rawId.trim();
        try {
            int num = Integer.parseInt(trimmed);
            return String.format("%03d", num);
        } catch (NumberFormatException e) {
            return trimmed;
        }
    }

    /**
     * Simple internal pair helper.
     */
    public static class Pair<F, S> {
        public final F first;
        public final S second;

        public Pair(F first, S second) {
            this.first = first;
            this.second = second;
        }
    }
}
