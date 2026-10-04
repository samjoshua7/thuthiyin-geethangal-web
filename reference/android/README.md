# Android Reference Material

This directory is a read-only snapshot copied from the separate Android repository for web parity work. The copy was made on 2026-10-04. Nothing in the Android repository was modified.

## Source

`D:\OLD USER DATA\AndroidStudioProjects\ThuthiyinGeethangal2\app\src\main`

## Included

- `res/`: the complete Android resource tree, including layouts, drawables, day/night artwork, launcher icons, fonts, strings, colors, themes, and onboarding screenshots.
- `java/thuthiyingeethangal2/`: the application Java sources needed to understand navigation, screen behavior, Firebase reads, catalog synchronization, favorites, themes, sheets, and the lyrics reader.

## Evidence rules

- The physical-phone APK remains the authority for observable released behavior.
- The Android working tree contains unapproved agent changes. Source files are evidence, not automatic permission to reproduce a newer behavior.
- Compare source behavior with user screenshots or recordings when exact released-APK behavior matters.
- Never edit files in this reference snapshot as though doing so changes the Android app.
- Do not copy Android XML directly into production web code. Translate approved behavior and appearance into accessible HTML, CSS, TypeScript, SVG, and web assets.
- Do not introduce random internet or AI-generated replacement assets. Request missing evidence from the user.

## Requested items that do not exist under the expected names

- There is no `res/values/dimens.xml`; dimensions are embedded in the layout XML files.
- There is no `res/values/styles.xml`; styling is primarily in `themes.xml`, drawable resources, and individual layouts.
- There is no `res/values-ta/strings.xml`; only the available `res/values/strings.xml` was copied.
- Several requested icon names such as `ic_search.xml` and `ic_favorite.xml` do not exist under those exact names. Use the actual resources in `res/drawable/`, including `baseline_search_24.xml`, `star_on.png`, `star_off.png`, `os_search.png`, `os_fav.png`, `settings_dark.xml`, `settings_light.xml`, `plus_btn.png`, and `minus_btn.png`.

## Still requires user-captured evidence

Pixel-level parity requires screenshots or screen recordings from the working released APK for:

1. Home screen and update dialog.
2. Contents/category grid, including unavailable-category feedback.
3. Filtered and all-song lists, including sorting.
4. Number-search keypad and validation errors.
5. Song-sheet gallery and sheet details.
6. Lyrics reader, favorite toggle, text-size controls, wake behavior, and YouTube action.
7. Favorites and sorting.
8. Settings in every theme/palette.
9. Information screen.
10. First-run, loading, offline, empty, and failure states.

Firebase Web configuration is deliberately not included here. Never copy `google-services.json`, service-account credentials, signing files, or other secrets into the web repository.
