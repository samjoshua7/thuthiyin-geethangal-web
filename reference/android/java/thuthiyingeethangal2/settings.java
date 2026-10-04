package com.example.thuthiyingeethangal2;

import android.os.Bundle;
import android.widget.ImageView;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.Switch;

import androidx.activity.OnBackPressedCallback;
import androidx.appcompat.app.AppCompatActivity;

import com.example.thuthiyingeethangal2.util.ThemeUtils;

public class settings extends AppCompatActivity {

    private Switch darkModeSwitch;
    private RadioGroup paletteRadioGroup;
    private boolean isBinding = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Apply user-selected theme palette before view inflation
        ThemeUtils.applyTheme(this);
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_settings);

        // Find views
        darkModeSwitch = findViewById(R.id.darkModeSwitch);
        paletteRadioGroup = findViewById(R.id.paletteRadioGroup);
        ImageView backButton = findViewById(R.id.back_btn);

        // Load current settings into UI
        loadSettings();

        // Listen for dark mode toggle
        darkModeSwitch.setOnCheckedChangeListener((buttonView, isChecked) -> {
            if (!isBinding) {
                ThemeUtils.setDarkModeEnabled(settings.this, isChecked);
            }
        });

        // Listen for palette change
        paletteRadioGroup.setOnCheckedChangeListener((group, checkedId) -> {
            if (isBinding) return;

            String selectedPalette = ThemeUtils.PALETTE_BLUE;
            if (checkedId == R.id.radio_maroon) {
                selectedPalette = ThemeUtils.PALETTE_MAROON;
            } else if (checkedId == R.id.radio_emerald) {
                selectedPalette = ThemeUtils.PALETTE_EMERALD;
            } else if (checkedId == R.id.radio_purple) {
                selectedPalette = ThemeUtils.PALETTE_PURPLE;
            }

            String currentPalette = ThemeUtils.getSelectedPalette(settings.this);
            if (!selectedPalette.equals(currentPalette)) {
                ThemeUtils.setSelectedPalette(settings.this, selectedPalette);
                recreate();
            }
        });

        // Modern back press dispatcher
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                finish();
            }
        });

        backButton.setOnClickListener(v -> finish());
    }

    private void loadSettings() {
        isBinding = true;
        try {
            boolean isDarkMode = ThemeUtils.isDarkModeEnabled(this);
            darkModeSwitch.setChecked(isDarkMode);

            String currentPalette = ThemeUtils.getSelectedPalette(this);
            int selectedRadioId = R.id.radio_blue;
            if (ThemeUtils.PALETTE_MAROON.equalsIgnoreCase(currentPalette)) {
                selectedRadioId = R.id.radio_maroon;
            } else if (ThemeUtils.PALETTE_EMERALD.equalsIgnoreCase(currentPalette)) {
                selectedRadioId = R.id.radio_emerald;
            } else if (ThemeUtils.PALETTE_PURPLE.equalsIgnoreCase(currentPalette)) {
                selectedRadioId = R.id.radio_purple;
            }

            RadioButton selectedButton = findViewById(selectedRadioId);
            if (selectedButton != null) {
                selectedButton.setChecked(true);
            }
        } finally {
            isBinding = false;
        }
    }
}
