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
  androidApkDownloadUrl:
    'https://www.dropbox.com/scl/fi/0s0xzfbeixnh4y7y8x01u/ThuthiyinGeethangal_v1_Oct30.apk?rlkey=icedfa5z15ak6y3n6uzvdkw2l&e=1&st=ne8dc8lp&dl=1',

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

  KEY_INSTALL_PROMPT_LAST_DISMISSED: 'install_prompt_last_dismissed',
  KEY_INSTALL_PROMPT_DISMISS_COUNT: 'install_prompt_dismiss_count',
  KEY_INSTALL_PROMPT_NEVER_ASK: 'install_prompt_never_ask',

  COOKIE_BYPASS_PROMO: 'tg_bypass_promo',
  STORAGE_BYPASS_PROMO: 'tg_bypass_promo',

  DEFAULT_MAX_TAM: 650,
  DEFAULT_MAX_MAL: 850,
  TEXT_SIZE_MIN_SP: 12,
  TEXT_SIZE_MAX_SP: 38,
  TEXT_SIZE_STEP_SP: 2,
} as const;

export const INSTALL_STRINGS = {
  sheetTitle: 'செயலியை நிறுவுங்கள் (Install App)',
  sheetSubtitle: 'Safari-ல் 3 எளிய படிகளில் முகப்புத் திரையில் சேர்க்கலாம் (Add to Home Screen in 3 quick steps)',
  safariStep1: 'கீழே உள்ள பகிர் பொத்தானைத் தட்டவும் (Tap the Share button below).',
  safariStep1Title: '1. பகிர் (Share) பொத்தானைத் தட்டவும்',
  safariStep1Subtitle: 'Tap the Share button in Safari toolbar',
  safariStep1Hint: 'iPhone: கீழ் கருவிப்பட்டை (Bottom bar) | iPad: மேல் கருவிப்பட்டை (Top bar)',
  safariStep2: 'பட்டியலில் "Add to Home Screen" என்பதைத் தேர்ந்தெடுக்கவும்.',
  safariStep2Title: '2. "Add to Home Screen" தேர்ந்தெடுக்கவும்',
  safariStep2Subtitle: 'Scroll down and tap "Add to Home Screen"',
  safariStep2Hint: 'பட்டியலை கீழ்நோக்கி நகர்த்தி "Add to Home Screen" என்பதைத் தட்டவும்',
  safariStep3: 'மேல் வலது மூலையில் உள்ள "Add" என்பதைத் தட்டவும்.',
  safariStep3Title: '3. "Add" (சேர்) என்பதைத் தட்டவும்',
  safariStep3Subtitle: 'Tap "Add" in the top-right corner to finish',
  safariStep3Hint: 'மேல் வலது மூலையில் உள்ள "Add" என்பதைத் தட்டினால் முகப்புத் திரையில் நிறுவப்படும்',
  iosHonestyNote: 'Apple Safari-ல் இந்த 3 படிகள் வழியாக மட்டுமே செயலியை நிறுவ முடியும் (Apple requires this 3-step action in Safari)',
  chromeIosStep1: 'மேல் வலதுபுறத்தில் உள்ள பகிர் பொத்தானைத் தட்டவும் (Tap Share button).',
  chromeIosStep2: '"Add to Home Screen" என்பதைத் தட்டவும்.',
  chromiumStep1: 'நிறுவு பொத்தானைத் தட்டி உறுதிப்படுத்தவும் (Tap Install to confirm).',
  genericStep1: 'உங்கள் உலாவியின் மெனுவில் (Menu) "Add to Home screen" என்பதைத் தேர்ந்தெடுக்கவும்.',
  buttonInstallNow: 'செயலியை நிறுவு (Install App)',
  buttonDone: 'புரிந்தது / முடிந்தது (Got it / Done)',
  buttonLater: 'பின்னர் நினைவூட்டு (Remind Later)',
  buttonNever: 'மீண்டும் கேட்காதே (Don’t Ask Again)',
  installedStatus: 'செயலி முகப்புத் திரையில் நிறுவப்பட்டுள்ளது ✓',
  installManualAction: 'செயலியை நிறுவு (Install App)',
  installManualDesc: 'iPhone / Android முகப்புத் திரையில் நிறுவவும்',
  offlineReadyNotice: 'ஆஃப்லைன் வசதி: இணைய இணைப்பு இல்லாமலும் பாடல் புத்தகமும் செயல்படும் (Full offline access without internet)',
} as const;


