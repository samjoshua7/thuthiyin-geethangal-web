/**
 * Central string constants extracted directly from Android reference:
 * - reference/android/res/values/strings.xml
 * - reference/android/java/thuthiyingeethangal2/util/AppConstants.java
 */

export const STRINGS = {
  appName: 'Thuthiyin Geethangal',

  // Sort Options for Liked Songs / Favorites (array index 0, 1, 2)
  sortOptionsFavorites: [
    'Recently added',
    'By song number',
    'Alphabetical order',
  ] as const,

  // Sort Options for Songs List (array index 0, 1)
  sortOptionsSongs: [
    'Alphabetical Order',
    'Firebase Stored Order',
  ] as const,

  // Sort Options for Song Sheets (array index 0, 1)
  sortOptionsSongSheets: [
    'Sort by date',
    'Sort by name',
  ] as const,

  // Category and Letter Index Feedback
  noSongsForLetter: 'No songs are currently available for this letter.',
  letterMalayalamLabel: 'மலையாளம்',
  letterAllSongsLabel: 'All Songs',
  tamilSongsSuffix: '   பாடல்கள்',
  malayalamSongsTitle: 'மலையாள பாடல்கள்',

  // Update & Sync Status Messages
  lyricsUpToDate: 'Lyrics are up to date.',
  updateAvailableTitle: 'Lyrics Update Available',
  updateInProgress: 'Updating lyrics catalog…',
  updateFailedToast: 'Update failed. Previous lyrics catalog preserved. Tap to retry.',
  updateSuccessToast: 'Data updated successfully.',
  noInternetUpdate: 'No internet connection. Cannot check for updates.',
  firstTimeWelcomeTitle: 'Welcome',
  firstTimeWelcomeMessage: 'This is your first use. Please ensure you have an active internet connection to proceed.',
  firstTimeSyncSuccess: 'Initial synchronization complete. All songs available offline.',
  firstTimeSyncFailed: 'Initial setup failed. Please check connection and try again.',

  // Unavailable Song in Favorites
  songUnavailableFormat: (id: string) => `Song ${id} (Unavailable)`,
  songUnavailableToast: 'This song is unavailable in the current catalog.',

  // Theme & Palette Titles
  themePaletteTitle: 'Color Theme',
  paletteBlue: 'Celestial Blue',
  paletteMaroon: 'Royal Maroon',
  paletteEmerald: 'Deep Emerald',
  palettePurple: 'Imperial Purple',
  darkModeTitle: 'Dark Mode',
  darkModeSubtitle: 'Enable dark theme for night reading',
  themePaletteSubtitle: 'Select an accent color palette for the app',

  // Screen Wake Lock & Lyrics Reader
  screenAlwaysOn: 'Screen: ALWAYS ON',
  screenWillOff: 'Screen: Will OFF',
  addedToFavorites: 'Added to favorites',
  removedFromFavorites: 'Removed from favorites',
  songNotFound: 'This song was not found in the database.',

  // Number Search
  pleaseEnterNumber: 'Please enter a Song number',
  enterValidNumber: 'Enter a Valid Song number',
  noSongFoundNumber: 'No song found with this number',

  // External Links
  youtubeChannelUrl: 'https://www.youtube.com/@brorselvaraj?sub_confirmation=1',
  whatsappGroupUrl: 'https://chat.whatsapp.com/KrdO9ckv89zByIBzK7pphd',
  officialInfoSiteUrl: 'https://sites.google.com/view/thuthiyin-geethangal',

  // Special Category Keys
  categoryDots: '....',
  categoryMalayalam: 'mal',
  categoryAll: 'ALL',
} as const;

export const APP_CONSTANTS = {
  PREFS_NAME: 'MyPrefs',
  PREFS_FAVORITES: 'favorites',
  KEY_DARK_MODE: 'darkMode',
  KEY_THEME_PALETTE: 'theme_palette',
  KEY_IS_FIRST_VISIT: 'isFirstVisit',
  KEY_TEXT_SIZE: 'TEXT_SIZE',

  DEFAULT_MAX_TAM: 650,
  DEFAULT_MAX_MAL: 850,
  TEXT_SIZE_MIN_SP: 12,
  TEXT_SIZE_MAX_SP: 38,
  TEXT_SIZE_STEP_SP: 2,
} as const;
