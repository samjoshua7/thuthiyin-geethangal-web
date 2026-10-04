package com.example.thuthiyingeethangal2;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.ImageView;
import android.widget.ProgressBar;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.recyclerview.widget.DividerItemDecoration;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.thuthiyingeethangal2.data.DataCallback;
import com.example.thuthiyingeethangal2.data.Song;
import com.example.thuthiyingeethangal2.data.SongRepository;
import com.example.thuthiyingeethangal2.ui.SongListAdapter;
import com.example.thuthiyingeethangal2.util.AppConstants;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class likedsongs extends AppCompatActivity {

    private static final String TAG = "LikedSongsActivity";
    private static final String KEY_SORT_SELECTION = "key_liked_sort_selection";

    private RecyclerView recyclerView;
    private SongListAdapter adapter;
    private Spinner sortSpinner;
    private ProgressBar progressBar;
    private TextView emptyText;

    private int currentSortOption = 0;
    private final List<Song> loadedLikedSongs = new ArrayList<>();
    private final Map<String, Long> songTimestamps = new HashMap<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        com.example.thuthiyingeethangal2.util.ThemeUtils.applyTheme(this);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_likedsongs);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        // Initialize views
        recyclerView = findViewById(R.id.recyclerView);
        sortSpinner = findViewById(R.id.sort_spinner);
        progressBar = findViewById(R.id.progressBar);
        emptyText = findViewById(R.id.empty_text);

        ImageView backButton = findViewById(R.id.back_btn);
        backButton.setOnClickListener(v -> finish());
        getOnBackPressedDispatcher().addCallback(this, new androidx.activity.OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                finish();
            }
        });

        // Configure RecyclerView
        recyclerView.setLayoutManager(new LinearLayoutManager(this));
        recyclerView.addItemDecoration(new DividerItemDecoration(this, DividerItemDecoration.VERTICAL));
        adapter = new SongListAdapter(this::onSongClicked, true);
        recyclerView.setAdapter(adapter);

        // Configure Spinner
        ArrayAdapter<CharSequence> spinnerAdapter = ArrayAdapter.createFromResource(this,
                R.array.sort_options, android.R.layout.simple_spinner_item);
        spinnerAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        sortSpinner.setAdapter(spinnerAdapter);

        if (savedInstanceState != null) {
            currentSortOption = savedInstanceState.getInt(KEY_SORT_SELECTION, 0);
            sortSpinner.setSelection(currentSortOption);
        }

        sortSpinner.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                currentSortOption = position;
                sortAndDisplayLikedSongs(position);
            }

            @Override
            public void onNothingSelected(AdapterView<?> parent) {
            }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadLikedSongs();
    }

    @Override
    protected void onSaveInstanceState(@NonNull Bundle outState) {
        super.onSaveInstanceState(outState);
        outState.putInt(KEY_SORT_SELECTION, currentSortOption);
    }

    private void onSongClicked(@NonNull Song song) {
        if (song.isUnavailable()) {
            Toast.makeText(this, "This song is unavailable in the current catalog.", Toast.LENGTH_SHORT).show();
            return;
        }
        Intent intent = new Intent(likedsongs.this, songview.class);
        intent.putExtra(AppConstants.EXTRA_SELECTED_SONG_NUMBER, song.getId());
        intent.putExtra(AppConstants.EXTRA_SELECTED_SONG_TITLE, song.getTitle());
        intent.putExtra(AppConstants.EXTRA_SOURCE_ACTIVITY, AppConstants.SOURCE_NUMBER);
        startActivity(intent);
    }


    private Set<String> getLikedSongNumbers() {
        SharedPreferences prefs = getSharedPreferences(AppConstants.PREFS_FAVORITES, MODE_PRIVATE);
        Set<String> rawSet = prefs.getStringSet(AppConstants.KEY_FAVORITE_SONGS, Collections.emptySet());
        Set<String> likedSet = new HashSet<>(rawSet != null ? rawSet : Collections.emptySet());

        songTimestamps.clear();
        long now = System.currentTimeMillis();
        for (String songNumber : likedSet) {
            long ts = prefs.getLong(AppConstants.KEY_TIMESTAMP_PREFIX + songNumber, now);
            songTimestamps.put(songNumber, ts);
        }
        return likedSet;
    }

    private void loadLikedSongs() {
        Set<String> likedSet = getLikedSongNumbers();
        if (likedSet.isEmpty()) {
            loadedLikedSongs.clear();
            adapter.submitList(Collections.emptyList());
            emptyText.setVisibility(View.VISIBLE);
            recyclerView.setVisibility(View.GONE);
            progressBar.setVisibility(View.GONE);
            return;
        }

        emptyText.setVisibility(View.GONE);
        recyclerView.setVisibility(View.VISIBLE);
        progressBar.setVisibility(View.VISIBLE);

        SongRepository.getInstance().fetchLikedSongs(likedSet, new DataCallback<List<Song>>() {
            @Override
            public void onSuccess(List<Song> songs) {
                loadedLikedSongs.clear();
                loadedLikedSongs.addAll(songs);
                sortAndDisplayLikedSongs(currentSortOption);
                progressBar.setVisibility(View.GONE);
                if (songs.isEmpty()) {
                    emptyText.setVisibility(View.VISIBLE);
                    recyclerView.setVisibility(View.GONE);
                } else {
                    emptyText.setVisibility(View.GONE);
                    recyclerView.setVisibility(View.VISIBLE);
                }
            }

            @Override
            public void onError(@NonNull Exception exception) {
                Log.e(TAG, "Failed to load favorites", exception);
                Toast.makeText(likedsongs.this, "Failed to load favorites. Please check your connection.", Toast.LENGTH_SHORT).show();
                progressBar.setVisibility(View.GONE);
            }
        });
    }

    private void sortAndDisplayLikedSongs(int sortOption) {
        if (loadedLikedSongs.isEmpty()) {
            adapter.submitList(Collections.emptyList());
            return;
        }

        List<Song> sorted = new ArrayList<>(loadedLikedSongs);
        switch (sortOption) {
            case 0: // Recently added
                Collections.sort(sorted, (s1, s2) -> {
                    Long t1 = songTimestamps.get(s1.getId());
                    Long t2 = songTimestamps.get(s2.getId());
                    long ts1 = t1 != null ? t1 : 0L;
                    long ts2 = t2 != null ? t2 : 0L;
                    return Long.compare(ts2, ts1);
                });
                break;
            case 1: // Song number ascending
                Collections.sort(sorted, (s1, s2) -> {
                    try {
                        int n1 = Integer.parseInt(s1.getId().replaceAll("[^0-9]", ""));
                        int n2 = Integer.parseInt(s2.getId().replaceAll("[^0-9]", ""));
                        return Integer.compare(n1, n2);
                    } catch (NumberFormatException e) {
                        return s1.getId().compareTo(s2.getId());
                    }
                });
                break;
            case 2: // Alphabetical
                Collections.sort(sorted, (s1, s2) -> s1.getTitle().compareTo(s2.getTitle()));
                break;
        }
        adapter.submitList(sorted);
    }
}