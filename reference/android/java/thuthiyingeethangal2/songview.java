package com.example.thuthiyingeethangal2;

import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.util.TypedValue;
import android.view.MotionEvent;
import android.view.ScaleGestureDetector;
import android.view.View;
import android.view.WindowManager;
import android.widget.ImageButton;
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

import com.example.thuthiyingeethangal2.data.DataCallback;
import com.example.thuthiyingeethangal2.data.Song;
import com.example.thuthiyingeethangal2.data.SongRepository;
import com.example.thuthiyingeethangal2.util.AppConstants;

import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class songview extends AppCompatActivity {

    private static final String TAG = "SongView";
    private static final String KEY_STATE_AWAKE = "key_state_awake";
    private static final String KEY_STATE_TEXT_SIZE = "key_state_text_size";

    private TextView songTitleTextView;
    private TextView songLyricsTextView;
    private TextView songnoTextView;
    private ImageButton screenButton;
    private ImageButton favButton;
    private ProgressBar progressBar;

    private boolean isScreenAwakeEnabled = true;
    private ScaleGestureDetector scaleGestureDetector;
    private float scaleFactor = 1.0f;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        com.example.thuthiyingeethangal2.util.ThemeUtils.applyTheme(this);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_songview);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        progressBar = findViewById(R.id.progressBar);
        progressBar.setVisibility(View.VISIBLE);

        songnoTextView = findViewById(R.id.song_no);
        songTitleTextView = findViewById(R.id.song_title);
        songLyricsTextView = findViewById(R.id.song_lyrics);
        favButton = findViewById(R.id.fav_btn);
        screenButton = findViewById(R.id.screen_btn);

        // Restore or initialize screen awake state (default is keep awake)
        if (savedInstanceState != null) {
            isScreenAwakeEnabled = savedInstanceState.getBoolean(KEY_STATE_AWAKE, true);
        }
        applyKeepScreenOn(isScreenAwakeEnabled, screenButton, false);

        screenButton.setOnClickListener(v -> {
            isScreenAwakeEnabled = !isScreenAwakeEnabled;
            applyKeepScreenOn(isScreenAwakeEnabled, screenButton, true);
        });


        // Initialize ZoomableScrollView with lyrics view
        ZoomableScrollView scrollView = findViewById(R.id.scrollView);
        scrollView.setTextView(songLyricsTextView);

        // Hide overlay buttons initially
        ImageButton addBtn = findViewById(R.id.add_btn);
        ImageButton subBtn = findViewById(R.id.sub_btn);
        ImageView settBtn = findViewById(R.id.settings_btn);
        addBtn.setVisibility(View.GONE);
        subBtn.setVisibility(View.GONE);
        settBtn.setVisibility(View.GONE);

        // Load persisted text size if available
        SharedPreferences appPrefs = getSharedPreferences(AppConstants.PREFS_NAME, MODE_PRIVATE);
        float savedTextSize = appPrefs.getFloat(AppConstants.KEY_TEXT_SIZE, -1f);
        if (savedInstanceState != null && savedInstanceState.containsKey(KEY_STATE_TEXT_SIZE)) {
            savedTextSize = savedInstanceState.getFloat(KEY_STATE_TEXT_SIZE);
        }
        if (savedTextSize > 0) {
            songLyricsTextView.setTextSize(TypedValue.COMPLEX_UNIT_PX, savedTextSize);
        }

        // Overlay toggle button
        ImageButton threeDottedButton = findViewById(R.id.overlay_btn);
        threeDottedButton.setOnClickListener(v -> {
            if (addBtn.getVisibility() == View.VISIBLE) {
                addBtn.setVisibility(View.GONE);
                subBtn.setVisibility(View.GONE);
                settBtn.setVisibility(View.GONE);
            } else {
                addBtn.setVisibility(View.VISIBLE);
                subBtn.setVisibility(View.VISIBLE);
                settBtn.setVisibility(View.VISIBLE);
                subBtn.bringToFront();
                addBtn.bringToFront();
                settBtn.bringToFront();
            }
        });

        // Text zoom in/out with preference persistence and density-aware bounds
        float minPx = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, 12f, getResources().getDisplayMetrics());
        float maxPx = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, 38f, getResources().getDisplayMetrics());
        float stepPx = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, 2f, getResources().getDisplayMetrics());

        addBtn.setOnClickListener(v -> {
            float currentSize = songLyricsTextView.getTextSize();
            float newSize = Math.min(maxPx, currentSize + stepPx);
            songLyricsTextView.setTextSize(TypedValue.COMPLEX_UNIT_PX, newSize);
            saveTextSize(newSize);
        });

        subBtn.setOnClickListener(v -> {
            float currentSize = songLyricsTextView.getTextSize();
            float newSize = Math.max(minPx, currentSize - stepPx);
            songLyricsTextView.setTextSize(TypedValue.COMPLEX_UNIT_PX, newSize);
            saveTextSize(newSize);
        });

        // Modern back button and dispatcher
        ImageView backButton = findViewById(R.id.back_btn);
        backButton.setOnClickListener(v -> finish());
        getOnBackPressedDispatcher().addCallback(this, new androidx.activity.OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                finish();
            }
        });

        // YouTube search button
        ImageView youtubeButton = findViewById(R.id.yt_app_btn);
        youtubeButton.setOnClickListener(v -> {
            String title = songTitleTextView.getText().toString().trim();
            if (title.isEmpty()) {
                Toast.makeText(getApplicationContext(), "Song title is empty", Toast.LENGTH_SHORT).show();
            } else {
                openYouTube(title);
            }
        });

        // Favorite toggle button
        favButton.setOnClickListener(v -> {
            String songId = songnoTextView.getText().toString().trim();
            if (isFavorite(songId)) {
                removeFromFavorites(songId);
                favButton.setImageResource(R.drawable.star_off);
                Toast.makeText(getApplicationContext(), "Removed from favorites", Toast.LENGTH_SHORT).show();
            } else {
                addToFavorites(songId);
                favButton.setImageResource(R.drawable.star_on);
                Toast.makeText(getApplicationContext(), "Added to favorites", Toast.LENGTH_SHORT).show();
            }
        });

        // Scale gesture detector
        scaleGestureDetector = new ScaleGestureDetector(this, new ScaleGestureDetector.SimpleOnScaleGestureListener() {
            @Override
            public boolean onScale(ScaleGestureDetector detector) {
                scaleFactor *= detector.getScaleFactor();
                scaleFactor = Math.max(0.5f, Math.min(scaleFactor, 3.0f));
                songLyricsTextView.setScaleX(scaleFactor);
                songLyricsTextView.setScaleY(scaleFactor);
                return true;
            }
        });

        // Load song data
        loadSongFromIntent(getIntent());
    }

    @Override
    protected void onSaveInstanceState(@NonNull Bundle outState) {
        super.onSaveInstanceState(outState);
        outState.putBoolean(KEY_STATE_AWAKE, isScreenAwakeEnabled);
        if (songLyricsTextView != null) {
            outState.putFloat(KEY_STATE_TEXT_SIZE, songLyricsTextView.getTextSize());
        }
    }


    private void saveTextSize(float sizePx) {
        getSharedPreferences(AppConstants.PREFS_NAME, MODE_PRIVATE)
                .edit()
                .putFloat(AppConstants.KEY_TEXT_SIZE, sizePx)
                .apply();
    }

    private void loadSongFromIntent(Intent intent) {
        if (intent == null) {
            progressBar.setVisibility(View.GONE);
            return;
        }

        String sourceActivity = intent.getStringExtra(AppConstants.EXTRA_SOURCE_ACTIVITY);
        String selectedSongNumber = intent.getStringExtra(AppConstants.EXTRA_SELECTED_SONG_NUMBER);
        if (selectedSongNumber == null) {
            selectedSongNumber = intent.getStringExtra("selected_song_id");
        }

        if (selectedSongNumber != null && !selectedSongNumber.trim().isEmpty()) {
            songnoTextView.setText(selectedSongNumber);
            SongRepository.getInstance().getSongById(selectedSongNumber, new DataCallback<Song>() {
                @Override
                public void onSuccess(Song song) {
                    displaySong(song);
                }

                @Override
                public void onError(@NonNull Exception exception) {
                    Log.e(TAG, "Error fetching song by ID: " + exception.getMessage());
                    songLyricsTextView.setText("This song was not found in the database.");
                    progressBar.setVisibility(View.GONE);
                }
            });
        } else if (AppConstants.SOURCE_TITLE.equals(sourceActivity) || intent.hasExtra(AppConstants.EXTRA_SELECTED_SONG_TITLE)) {
            String selectedSongTitle = intent.getStringExtra(AppConstants.EXTRA_SELECTED_SONG_TITLE);
            if (selectedSongTitle != null) {
                songTitleTextView.setText(selectedSongTitle);
                SongRepository.getInstance().getSongByTitle(selectedSongTitle, new DataCallback<Song>() {
                    @Override
                    public void onSuccess(Song song) {
                        displaySong(song);
                    }

                    @Override
                    public void onError(@NonNull Exception exception) {
                        Log.e(TAG, "Error fetching song by title: " + exception.getMessage());
                        songLyricsTextView.setText("This song was not found in the database.");
                        progressBar.setVisibility(View.GONE);
                    }
                });
            } else {
                progressBar.setVisibility(View.GONE);
            }
        } else {
            progressBar.setVisibility(View.GONE);
        }
    }

    private void displaySong(@NonNull Song song) {
        songnoTextView.setText(song.getId());
        songTitleTextView.setText(song.getTitle());
        songLyricsTextView.setText(song.getLyrics().isEmpty() ? "Lyrics not available" : song.getLyrics());
        progressBar.setVisibility(View.GONE);
        updateFavoriteButtonState(song.getId());
    }

    private void applyKeepScreenOn(boolean keepAwake, ImageButton screenBtn, boolean showToast) {
        if (keepAwake) {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            if (showToast) {
                Toast.makeText(getApplicationContext(), "Screen: ALWAYS ON", Toast.LENGTH_SHORT).show();
            }
            screenBtn.setBackgroundResource(R.drawable.on_btn);
        } else {
            getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            if (showToast) {
                Toast.makeText(getApplicationContext(), "Screen: Will OFF", Toast.LENGTH_SHORT).show();
            }
            screenBtn.setBackgroundResource(R.drawable.off_btn);
        }
    }


    @Override
    public boolean onTouchEvent(MotionEvent event) {
        if (scaleGestureDetector != null) {
            scaleGestureDetector.onTouchEvent(event);
        }
        return true;
    }

    private void openYouTube(@NonNull String selectedSongTitle) {
        String query = selectedSongTitle + " song";
        Uri uri = Uri.parse("https://www.youtube.com/results?search_query=" + query);
        Intent intent = new Intent(Intent.ACTION_VIEW, uri);
        intent.putExtra("force_fullscreen", true);
        intent.setPackage("com.google.android.youtube");

        PackageManager packageManager = getPackageManager();
        List<ResolveInfo> resolveInfoList = packageManager.queryIntentActivities(intent, PackageManager.MATCH_DEFAULT_ONLY);

        if (!resolveInfoList.isEmpty()) {
            startActivity(intent);
        } else {
            Intent webIntent = new Intent(Intent.ACTION_VIEW, uri);
            startActivity(webIntent);
        }
    }

    private void updateFavoriteButtonState(String songId) {
        if (isFavorite(songId)) {
            favButton.setImageResource(R.drawable.star_on);
        } else {
            favButton.setImageResource(R.drawable.star_off);
        }
    }

    private boolean isFavorite(String songId) {
        if (songId == null || songId.trim().isEmpty()) return false;
        SharedPreferences sharedPreferences = getSharedPreferences(AppConstants.PREFS_FAVORITES, MODE_PRIVATE);
        Set<String> favoriteSet = sharedPreferences.getStringSet(AppConstants.KEY_FAVORITE_SONGS, Collections.emptySet());
        return favoriteSet != null && favoriteSet.contains(songId);
    }

    private void addToFavorites(String songId) {
        if (songId == null || songId.trim().isEmpty()) return;
        SharedPreferences sharedPreferences = getSharedPreferences(AppConstants.PREFS_FAVORITES, MODE_PRIVATE);
        Set<String> current = sharedPreferences.getStringSet(AppConstants.KEY_FAVORITE_SONGS, Collections.emptySet());
        Set<String> updated = new HashSet<>(current != null ? current : Collections.emptySet());
        updated.add(songId);

        sharedPreferences.edit()
                .putStringSet(AppConstants.KEY_FAVORITE_SONGS, updated)
                .putLong(AppConstants.KEY_TIMESTAMP_PREFIX + songId, System.currentTimeMillis())
                .apply();
    }

    private void removeFromFavorites(String songId) {
        if (songId == null || songId.trim().isEmpty()) return;
        SharedPreferences sharedPreferences = getSharedPreferences(AppConstants.PREFS_FAVORITES, MODE_PRIVATE);
        Set<String> current = sharedPreferences.getStringSet(AppConstants.KEY_FAVORITE_SONGS, Collections.emptySet());
        Set<String> updated = new HashSet<>(current != null ? current : Collections.emptySet());
        updated.remove(songId);

        sharedPreferences.edit()
                .putStringSet(AppConstants.KEY_FAVORITE_SONGS, updated)
                .remove(AppConstants.KEY_TIMESTAMP_PREFIX + songId)
                .apply();
    }

    public void songnosrch(View view) {
        Intent intent = new Intent(songview.this, numbersearch.class);
        startActivity(intent);
    }

    public void settings(View view) {
        Intent intent = new Intent(songview.this, settings.class);
        startActivity(intent);
    }
}