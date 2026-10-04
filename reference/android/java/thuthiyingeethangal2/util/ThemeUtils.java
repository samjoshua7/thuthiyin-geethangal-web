package com.example.thuthiyingeethangal2.util;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;

import androidx.annotation.NonNull;
import androidx.annotation.StyleRes;
import androidx.appcompat.app.AppCompatDelegate;

import com.example.thuthiyingeethangal2.R;

/**
 * Utility for applying and managing user-selected color palettes and dark mode.
 */
public final class ThemeUtils {

    public static final String PREF_NAME = "MyPrefs";
    public static final String KEY_THEME_PALETTE = "theme_palette";
    public static final String KEY_DARK_MODE = "darkMode";

    public static final String PALETTE_BLUE = "blue";
    public static final String PALETTE_MAROON = "maroon";
    public static final String PALETTE_EMERALD = "emerald";
    public static final String PALETTE_PURPLE = "purple";

    private ThemeUtils() {}

    /**
     * Applies the user-selected theme style to the activity.
     * Must be called in Activity.onCreate() prior to setContentView().
     */
    public static void applyTheme(@NonNull Activity activity) {
        String palette = getSelectedPalette(activity);
        activity.setTheme(getThemeResId(palette));
    }

    /**
     * Initializes global night mode state on application launch.
     */
    public static void initNightMode(@NonNull Context context) {
        boolean isDarkMode = isDarkModeEnabled(context);
        AppCompatDelegate.setDefaultNightMode(
                isDarkMode ? AppCompatDelegate.MODE_NIGHT_YES : AppCompatDelegate.MODE_NIGHT_NO
        );
    }

    @StyleRes
    public static int getThemeResId(String palette) {
        if (palette == null) {
            return R.style.Theme_ThuthiyinGeethangal2_Blue;
        }
        switch (palette.toLowerCase()) {
            case PALETTE_MAROON:
                return R.style.Theme_ThuthiyinGeethangal2_Maroon;
            case PALETTE_EMERALD:
                return R.style.Theme_ThuthiyinGeethangal2_Emerald;
            case PALETTE_PURPLE:
                return R.style.Theme_ThuthiyinGeethangal2_Purple;
            case PALETTE_BLUE:
            default:
                return R.style.Theme_ThuthiyinGeethangal2_Blue;
        }
    }

    @NonNull
    public static String getSelectedPalette(@NonNull Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        return prefs.getString(KEY_THEME_PALETTE, PALETTE_BLUE);
    }

    public static void setSelectedPalette(@NonNull Context context, @NonNull String palette) {
        SharedPreferences prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        prefs.edit().putString(KEY_THEME_PALETTE, palette).apply();
    }

    public static boolean isDarkModeEnabled(@NonNull Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        return prefs.getBoolean(KEY_DARK_MODE, false);
    }

    public static void setDarkModeEnabled(@NonNull Context context, boolean enabled) {
        SharedPreferences prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        prefs.edit().putBoolean(KEY_DARK_MODE, enabled).apply();
        AppCompatDelegate.setDefaultNightMode(
                enabled ? AppCompatDelegate.MODE_NIGHT_YES : AppCompatDelegate.MODE_NIGHT_NO
        );
    }
}
