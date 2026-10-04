package com.example.thuthiyingeethangal2;

import android.content.Intent;
import android.os.Bundle;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.thuthiyingeethangal2.data.CatalogManager;
import com.example.thuthiyingeethangal2.ui.LetterGridAdapter;
import com.example.thuthiyingeethangal2.util.AppConstants;

import java.util.ArrayList;
import java.util.List;

/**
 * Contents screen displaying data-driven Tamil & Malayalam letter index.
 * Dynamically computes availability from the local lyrics catalog and
 * provides non-navigating feedback for empty categories.
 */
public class contents extends AppCompatActivity {

    private LetterGridAdapter adapter;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        com.example.thuthiyingeethangal2.util.ThemeUtils.applyTheme(this);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_contents);

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        ImageView backButton = findViewById(R.id.back_btn);
        backButton.setOnClickListener(v -> finish());

        RecyclerView recyclerView = findViewById(R.id.letter_recycler_view);
        List<LetterGridAdapter.LetterItem> items = createLetterItems();

        adapter = new LetterGridAdapter(items, item -> {
            if (AppConstants.LETTER_ALL.equals(item.letterKey)) {
                startActivity(new Intent(contents.this, allsongs.class));
            } else if (!item.isAvailable) {
                Toast.makeText(contents.this, getString(R.string.no_songs_for_letter), Toast.LENGTH_SHORT).show();
            } else {
                openSongsActivityWithLetter(item.letterKey);
            }
        });

        GridLayoutManager gridLayoutManager = new GridLayoutManager(this, 4);
        gridLayoutManager.setSpanSizeLookup(new GridLayoutManager.SpanSizeLookup() {
            @Override
            public int getSpanSize(int position) {
                return adapter.getSpanSize(position);
            }
        });

        recyclerView.setLayoutManager(gridLayoutManager);
        recyclerView.setAdapter(adapter);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (adapter != null) {
            adapter.updateItems(createLetterItems());
        }
    }

    private List<LetterGridAdapter.LetterItem> createLetterItems() {
        List<LetterGridAdapter.LetterItem> items = new ArrayList<>();
        CatalogManager catalog = CatalogManager.getInstance();

        String[] letters = {
                "அ", "ஆ", "இ", "ஈ",
                "உ", "ஊ", "எ", "ஏ",
                "ஐ", "ஒ", "ஓ", "ஔ",
                "க", "ங", "ச", "ஞ",
                "ட", "ண", "த", "ந",
                "ப", "ம", "ய", "ர",
                "ல", "வ", "ழ", "ள",
                "ற", AppConstants.LETTER_DOTS
        };

        for (String letter : letters) {
            int count = catalog.getCategoryCount(letter);
            boolean isAvailable = !catalog.hasActiveCatalog() || count > 0;
            items.add(new LetterGridAdapter.LetterItem(letter, letter, 1, count, isAvailable));
        }

        // Malayalam button takes 2 columns
        int malCount = catalog.getCategoryCount(AppConstants.LETTER_MALAYALAM);
        boolean malAvailable = !catalog.hasActiveCatalog() || malCount > 0;
        items.add(new LetterGridAdapter.LetterItem("மலையாளம்", AppConstants.LETTER_MALAYALAM, 2, malCount, malAvailable));

        // All songs button takes full 4 columns
        int allCount = catalog.getSongCount();
        items.add(new LetterGridAdapter.LetterItem("All Songs", AppConstants.LETTER_ALL, 4, allCount, true));

        return items;
    }

    private void openSongsActivityWithLetter(String letter) {
        Intent intent = new Intent(this, songs.class);
        intent.putExtra(AppConstants.EXTRA_SELECTED_LETTER, letter);
        startActivity(intent);
    }
}
