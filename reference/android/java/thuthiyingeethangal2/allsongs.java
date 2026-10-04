package com.example.thuthiyingeethangal2;

import android.content.Intent;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.ImageView;
import android.widget.ProgressBar;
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
import java.util.List;

public class allsongs extends AppCompatActivity {

    private static final String TAG = "AllSongsActivity";

    private RecyclerView recyclerView;
    private SongListAdapter adapter;
    private ProgressBar progressBar;
    private TextView title;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        com.example.thuthiyingeethangal2.util.ThemeUtils.applyTheme(this);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_allsongs);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        // Initialize views
        progressBar = findViewById(R.id.progressBar);
        recyclerView = findViewById(R.id.recyclerView);
        title = findViewById(R.id.title);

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

        // Fetch data
        loadAllSongs();
    }

    private void loadAllSongs() {
        progressBar.setVisibility(View.VISIBLE);
        SongRepository.getInstance().fetchAllSongs(new DataCallback<List<Song>>() {
            @Override
            public void onSuccess(List<Song> songs) {
                adapter.submitList(new ArrayList<>(songs));
                progressBar.setVisibility(View.GONE);
            }

            @Override
            public void onError(@NonNull Exception exception) {
                Log.e(TAG, "Failed to load all songs", exception);
                Toast.makeText(getApplicationContext(), "Failed to load songs. Please check your connection.", Toast.LENGTH_SHORT).show();
                progressBar.setVisibility(View.GONE);
            }
        });
    }

    private void onSongClicked(@NonNull Song selectedSong) {
        Intent intent = new Intent(allsongs.this, songview.class);
        intent.putExtra(AppConstants.EXTRA_SELECTED_SONG_NUMBER, selectedSong.getId());
        intent.putExtra(AppConstants.EXTRA_SELECTED_SONG_TITLE, selectedSong.getTitle());
        intent.putExtra(AppConstants.EXTRA_SOURCE_ACTIVITY, AppConstants.SOURCE_NUMBER);
        startActivity(intent);
    }
}