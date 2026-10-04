package com.example.thuthiyingeethangal2.util;

/**
 * Central repository for all application constants including SharedPreferences names,
 * keys, Intent extras, and source routing tags.
 */
public final class AppConstants {

    private AppConstants() {
        // Prevent instantiation
    }

    // SharedPreferences Names
    public static final String PREFS_NAME = "MyPrefs";
    public static final String PREFS_FAVORITES = "favorites";

    // SharedPreferences Keys
    public static final String KEY_DARK_MODE = "darkMode";
    public static final String KEY_IS_FIRST_VISIT = "isFirstVisit";
    public static final String KEY_IS_CONNECTED_TO_FIREBASE = "isConnectedToFirebase";
    public static final String KEY_LAST_UPDATE_CHECK = "lastUpdateCheck";
    public static final String KEY_FAVORITE_SONGS = "favorite_songs";
    public static final String KEY_TIMESTAMP_PREFIX = "timestamp_";
    public static final String KEY_TEXT_SIZE = "TEXT_SIZE";

    // Intent Extras
    public static final String EXTRA_SOURCE_ACTIVITY = "source_activity";
    public static final String EXTRA_SELECTED_LETTER = "selected_letter";
    public static final String EXTRA_SELECTED_SHEET = "selected_sheet";
    public static final String EXTRA_SHEET_ID = "sheetId";
    public static final String EXTRA_SELECTED_SONG_NUMBER = "selected_song_number";
    public static final String EXTRA_SELECTED_SONG_TITLE = "selected_song_title";

    // Routing / Category Tags
    public static final String SOURCE_NUMBER = "number";
    public static final String SOURCE_TITLE = "title";
    public static final String SOURCE_SONGSHEET = "songsheet";
    public static final String LETTER_MALAYALAM = "mal";
    public static final String LETTER_DOTS = "....";
    public static final String LETTER_ALL = "ALL";

    // Firebase Database Node Names
    public static final String NODE_SONGS = "songs";
    public static final String NODE_SHEETS = "sheets";
    public static final String NODE_LAST_UPDATE = "lastUpdateTimestamp";
    public static final String NODE_ALERT_MSG = "alertmsg";
    public static final String NODE_MAX_TAM = "maxTamNumber";
    public static final String NODE_MAX_MAL = "maxMalNumber";
}
