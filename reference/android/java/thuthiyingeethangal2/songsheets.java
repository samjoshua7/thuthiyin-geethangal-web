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
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.thuthiyingeethangal2.ui.SongSheetAdapter;
import com.example.thuthiyingeethangal2.util.AppConstants;
import com.google.firebase.database.DataSnapshot;
import com.google.firebase.database.DatabaseError;
import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;
import com.google.firebase.database.ValueEventListener;

import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
import java.util.List;
import java.util.Locale;

public class songsheets extends AppCompatActivity {

    private static final String TAG = "SongSheetsActivity";
    private static final String KEY_SHEETS_SORT = "key_sheets_sort_position";

    private RecyclerView recyclerView;
    private SongSheetAdapter adapter;
    private ProgressBar progressBar;
    private Spinner sortSpinner;
    private TextView emptyText;

    private int currentSortOption = 0;
    private final List<SongSheet> loadedSheets = new ArrayList<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        com.example.thuthiyingeethangal2.util.ThemeUtils.applyTheme(this);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_songsheets);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        // Initialize views
        recyclerView = findViewById(R.id.recyclerView);
        progressBar = findViewById(R.id.ss_progressBar);
        sortSpinner = findViewById(R.id.sort_spinner);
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
        adapter = new SongSheetAdapter(this::onSheetClicked);
        recyclerView.setAdapter(adapter);

        // Configure Spinner
        ArrayAdapter<CharSequence> spinnerAdapter = ArrayAdapter.createFromResource(this,
                R.array.sort_options_songsheets, android.R.layout.simple_spinner_item);
        spinnerAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        sortSpinner.setAdapter(spinnerAdapter);

        if (savedInstanceState != null) {
            currentSortOption = savedInstanceState.getInt(KEY_SHEETS_SORT, 0);
            sortSpinner.setSelection(currentSortOption);
        }

        sortSpinner.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                currentSortOption = position;
                sortAndDisplaySheets(position);
            }

            @Override
            public void onNothingSelected(AdapterView<?> parent) {
            }
        });

        // Fetch song sheets
        fetchSongSheets();
    }

    @Override
    protected void onSaveInstanceState(@NonNull Bundle outState) {
        super.onSaveInstanceState(outState);
        outState.putInt(KEY_SHEETS_SORT, currentSortOption);
    }

    private void onSheetClicked(@NonNull SongSheet sheet) {
        Log.d(TAG, "Selected sheet: " + sheet.getId());
        Intent intent = new Intent(songsheets.this, songs.class);
        intent.putExtra(AppConstants.EXTRA_SOURCE_ACTIVITY, AppConstants.SOURCE_SONGSHEET);
        intent.putExtra(AppConstants.EXTRA_SELECTED_SHEET, sheet.getTitle());
        intent.putExtra(AppConstants.EXTRA_SHEET_ID, sheet.getId());
        startActivity(intent);
    }

    private void fetchSongSheets() {
        if (com.example.thuthiyingeethangal2.data.CatalogManager.getInstance().hasActiveCatalog()) {
            List<SongSheet> localSheets = com.example.thuthiyingeethangal2.data.CatalogManager.getInstance().getAllSongSheets();
            if (!localSheets.isEmpty()) {
                loadedSheets.clear();
                loadedSheets.addAll(localSheets);
                progressBar.setVisibility(View.GONE);
                emptyText.setVisibility(View.GONE);
                recyclerView.setVisibility(View.VISIBLE);
                sortAndDisplaySheets(currentSortOption);
                return;
            }
        }

        progressBar.setVisibility(View.VISIBLE);
        DatabaseReference sheetsRef = FirebaseDatabase.getInstance().getReference("sheets");

        sheetsRef.addListenerForSingleValueEvent(new ValueEventListener() {
            @Override
            public void onDataChange(@NonNull DataSnapshot dataSnapshot) {
                loadedSheets.clear();
                SimpleDateFormat dateFormat = new SimpleDateFormat("dd-MM-yyyy", Locale.US);

                for (DataSnapshot snapshot : dataSnapshot.getChildren()) {
                    String sheetTitle = snapshot.child("T").getValue(String.class);
                    String sheetDate = snapshot.child("D").getValue(String.class);
                    String sheetImageUrl = snapshot.child("I").getValue(String.class);
                    String sheetId = snapshot.getKey();

                    if (sheetTitle != null && sheetId != null) {
                        Date parsedDate = null;
                        if (sheetDate != null && !sheetDate.trim().isEmpty()) {
                            try {
                                parsedDate = dateFormat.parse(sheetDate.trim());
                            } catch (ParseException ignored) {
                            }
                        }
                        loadedSheets.add(new SongSheet(sheetTitle, sheetDate, sheetImageUrl, sheetId, parsedDate));
                    }
                }

                progressBar.setVisibility(View.GONE);
                if (loadedSheets.isEmpty()) {
                    emptyText.setVisibility(View.VISIBLE);
                    recyclerView.setVisibility(View.GONE);
                } else {
                    emptyText.setVisibility(View.GONE);
                    recyclerView.setVisibility(View.VISIBLE);
                    sortAndDisplaySheets(currentSortOption);
                }
            }

            @Override
            public void onCancelled(@NonNull DatabaseError error) {
                Log.e(TAG, "Error loading song sheets", error.toException());
                Toast.makeText(getApplicationContext(), "Failed to load song sheets.", Toast.LENGTH_SHORT).show();
                progressBar.setVisibility(View.GONE);
            }
        });
    }

    private void sortAndDisplaySheets(int sortOption) {
        if (loadedSheets.isEmpty()) {
            adapter.submitList(Collections.emptyList());
            return;
        }

        List<SongSheet> sorted = new ArrayList<>(loadedSheets);
        switch (sortOption) {
            case 0: // Sort by date (Newest first)
                Collections.sort(sorted, (s1, s2) -> {
                    Date d1 = s1.getParsedDate();
                    Date d2 = s2.getParsedDate();
                    if (d1 == null && d2 == null) return 0;
                    if (d1 == null) return 1;
                    if (d2 == null) return -1;
                    return d2.compareTo(d1);
                });
                break;
            case 1: // Sort by name (Alphabetical)
                Collections.sort(sorted, (s1, s2) -> s1.getTitle().compareToIgnoreCase(s2.getTitle()));
                break;
        }
        adapter.submitList(sorted);
    }
}