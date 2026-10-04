package com.example.thuthiyingeethangal2;

import android.content.Intent;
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
import java.util.List;

public class songs extends AppCompatActivity {

    private static final String TAG = "SongsActivity";
    private static final String KEY_SORT_POSITION = "key_sort_position";

    private RecyclerView recyclerView;
    private SongListAdapter adapter;
    private TextView title;
    private ProgressBar progressBar;
    private Spinner sortSpinner;

    private String source;
    private String selectedLetterOrSheet;
    private String fLetter;
    private int currentSortPosition = 0;

    private final List<Song> loadedSongs = new ArrayList<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        com.example.thuthiyingeethangal2.util.ThemeUtils.applyTheme(this);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_songs);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        // Initialize back button
        ImageView backButton = findViewById(R.id.back_btn);
        backButton.bringToFront();
        backButton.setOnClickListener(v -> finish());

        getOnBackPressedDispatcher().addCallback(this, new androidx.activity.OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                finish();
            }
        });

        // Find views
        recyclerView = findViewById(R.id.recyclerView);
        title = findViewById(R.id.title);
        progressBar = findViewById(R.id.progressBar);
        sortSpinner = findViewById(R.id.sort_spinnersongs);

        // Get navigation extras
        source = getIntent().getStringExtra(AppConstants.EXTRA_SOURCE_ACTIVITY);
        selectedLetterOrSheet = getIntent().getStringExtra(AppConstants.EXTRA_SELECTED_LETTER);
        if (selectedLetterOrSheet == null) {
            selectedLetterOrSheet = getIntent().getStringExtra(AppConstants.EXTRA_SELECTED_SHEET);
        }
        fLetter = selectedLetterOrSheet;

        // Configure title
        if (AppConstants.SOURCE_SONGSHEET.equals(source)) {
            title.setText(selectedLetterOrSheet != null ? selectedLetterOrSheet : "");
        } else if ("mal".equals(selectedLetterOrSheet)) {
            title.setText("மலையாள பாடல்கள்");
        } else {
            title.setText("'" + (selectedLetterOrSheet != null ? selectedLetterOrSheet : "") + "'   பாடல்கள்");
        }

        // Configure RecyclerView
        LinearLayoutManager layoutManager = new LinearLayoutManager(this);
        recyclerView.setLayoutManager(layoutManager);
        recyclerView.addItemDecoration(new DividerItemDecoration(this, DividerItemDecoration.VERTICAL));

        boolean isSongSheet = AppConstants.SOURCE_SONGSHEET.equals(source);
        SongListAdapter.NumberFormatter numberFormatter = isSongSheet
                ? (song, position) -> String.valueOf(position + 1)
                : (song, position) -> song.getId();

        adapter = new SongListAdapter(this::onSongClicked, true, numberFormatter);
        recyclerView.setAdapter(adapter);

        // Configure sort spinner if present
        ArrayAdapter<CharSequence> spinnerAdapter = ArrayAdapter.createFromResource(this,
                R.array.sort_options_songs, android.R.layout.simple_spinner_item);
        spinnerAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        sortSpinner.setAdapter(spinnerAdapter);

        if (savedInstanceState != null) {
            currentSortPosition = savedInstanceState.getInt(KEY_SORT_POSITION, 0);
            sortSpinner.setSelection(currentSortPosition);
        }

        sortSpinner.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                currentSortPosition = position;
                applySorting(position);
            }

            @Override
            public void onNothingSelected(AdapterView<?> parent) {
            }
        });

        // Fetch songs
        if (isSongSheet) {
            fetchSongsFromSheet();
        } else {
            fetchSongsByFirstLetter();
        }
    }

    @Override
    protected void onSaveInstanceState(@NonNull Bundle outState) {
        super.onSaveInstanceState(outState);
        outState.putInt(KEY_SORT_POSITION, currentSortPosition);
    }

    private void onSongClicked(@NonNull Song song) {
        Intent intent = new Intent(songs.this, songview.class);
        intent.putExtra(AppConstants.EXTRA_SELECTED_SONG_NUMBER, song.getId());
        intent.putExtra(AppConstants.EXTRA_SELECTED_SONG_TITLE, song.getTitle());
        intent.putExtra(AppConstants.EXTRA_SOURCE_ACTIVITY, AppConstants.SOURCE_NUMBER);
        startActivity(intent);
    }

    private void fetchSongsFromSheet() {
        progressBar.setVisibility(View.VISIBLE);
        String sheetId = getIntent().getStringExtra(AppConstants.EXTRA_SHEET_ID);
        if (sheetId == null || sheetId.isEmpty()) {
            Toast.makeText(getApplicationContext(), "Song sheet not found.", Toast.LENGTH_SHORT).show();
            progressBar.setVisibility(View.GONE);
            return;
        }

        SongRepository.getInstance().fetchSongsForSheet(sheetId, new DataCallback<List<SongRepository.OrderedSheetSong>>() {
            @Override
            public void onSuccess(List<SongRepository.OrderedSheetSong> sheetSongs) {
                loadedSongs.clear();
                for (SongRepository.OrderedSheetSong item : sheetSongs) {
                    loadedSongs.add(item.song);
                }
                adapter.submitList(new ArrayList<>(loadedSongs));
                progressBar.setVisibility(View.GONE);
            }

            @Override
            public void onError(@NonNull Exception exception) {
                Log.e(TAG, "Failed to load song sheet", exception);
                Toast.makeText(getApplicationContext(), "Failed to load song sheet.", Toast.LENGTH_SHORT).show();
                progressBar.setVisibility(View.GONE);
            }
        });
    }

    private void fetchSongsByFirstLetter() {
        if (fLetter == null) {
            progressBar.setVisibility(View.GONE);
            return;
        }

        progressBar.setVisibility(View.VISIBLE);
        SongRepository.getInstance().fetchSongsByLetter(fLetter, currentSortPosition, new DataCallback<List<Song>>() {
            @Override
            public void onSuccess(List<Song> songs) {

                loadedSongs.clear();
                loadedSongs.addAll(songs);
                applySorting(currentSortPosition);
                progressBar.setVisibility(View.GONE);
            }

            @Override
            public void onError(@NonNull Exception exception) {
                Log.e(TAG, "Failed to fetch songs by letter", exception);
                Toast.makeText(getApplicationContext(), "Failed to load songs. Please check your connection.", Toast.LENGTH_SHORT).show();
                progressBar.setVisibility(View.GONE);
            }
        });
    }

    private void applySorting(int sortOption) {
        if (loadedSongs.isEmpty()) {
            return;
        }

        List<Song> sorted = new ArrayList<>(loadedSongs);
        if (sortOption == 1) {
            // Sort by song number ascending
            Collections.sort(sorted, (s1, s2) -> {
                try {
                    int n1 = Integer.parseInt(s1.getId().replaceAll("[^0-9]", ""));
                    int n2 = Integer.parseInt(s2.getId().replaceAll("[^0-9]", ""));
                    return Integer.compare(n1, n2);
                } catch (NumberFormatException e) {
                    return s1.getId().compareTo(s2.getId());
                }
            });
        } else {
            // Default: Sort by title alphabetically
            Collections.sort(sorted, (s1, s2) -> s1.getTitle().compareTo(s2.getTitle()));
        }
        adapter.submitList(sorted);
    }
}