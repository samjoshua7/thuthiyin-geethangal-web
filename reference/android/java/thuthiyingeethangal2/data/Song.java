package com.example.thuthiyingeethangal2.data;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.example.thuthiyingeethangal2.Information;
import com.google.firebase.database.DataSnapshot;

import java.io.Serializable;
import java.util.Objects;

/**
 * Immutable domain model representing a hymn/song.
 * Maps legacy Firebase Realtime Database fields (T: Title, L: Lyrics, S: Starting letter)
 * and guarantees non-null strings and clean newline handling.
 */
public class Song implements Serializable {

    private final String id;
    private final String title;
    private final String lyrics;
    private final String startingLetters;

    public Song(@NonNull String id, @Nullable String title, @Nullable String lyrics, @Nullable String startingLetters) {
        this.id = Objects.requireNonNull(id, "Song ID must not be null").trim();
        this.title = title != null ? title.trim() : "";
        this.lyrics = formatLyrics(lyrics);
        this.startingLetters = startingLetters != null ? startingLetters.trim() : "";
    }

    /**
     * Factory method creating a Song instance from a Firebase DataSnapshot.
     * Expects key to be the song number/ID and values under T, L, S.
     */
    @Nullable
    public static Song fromSnapshot(@NonNull DataSnapshot snapshot) {
        String key = snapshot.getKey();
        if (key == null || key.trim().isEmpty()) {
            return null;
        }

        Information info = snapshot.getValue(Information.class);
        if (info != null) {
            return new Song(key, info.getT(), info.getL(), info.getS());
        }

        String title = snapshot.child("T").getValue(String.class);
        String lyrics = snapshot.child("L").getValue(String.class);
        String startingLetter = snapshot.child("S").getValue(String.class);
        return new Song(key, title, lyrics, startingLetter);
    }

    /**
     * Unescapes double backslash newlines commonly stored in Firebase Realtime Database.
     */
    @NonNull
    public static String formatLyrics(@Nullable String rawLyrics) {
        if (rawLyrics == null) {
            return "";
        }
        return rawLyrics.replaceAll("\\\\n", "\n").trim();
    }

    @NonNull
    public String getId() {
        return id;
    }

    @NonNull
    public String getTitle() {
        return title;
    }

    @NonNull
    public String getLyrics() {
        return lyrics;
    }

    @NonNull
    public String getStartingLetters() {
        return startingLetters;
    }

    /**
     * Display label formatted as "{id}. {title}", or just "{title}" if ID is empty.
     */
    @NonNull
    public String getDisplayTitle() {
        if (title.isEmpty()) {
            return id;
        }
        return id + ". " + title;
    }

    /**
     * Checks if this song belongs to the given category key (e.g. "ALL", "....", "mal", or a Tamil letter).
     */
    public boolean matchesCategory(@NonNull String category) {
        if ("ALL".equalsIgnoreCase(category)) {
            return true;
        }
        if (startingLetters.isEmpty()) {
            return false;
        }
        if ("....".equals(category)) {
            return startingLetters.contains("....");
        }
        if ("mal".equalsIgnoreCase(category)) {
            return startingLetters.toLowerCase().contains("mal");
        }
        // Split on common delimiters if present
        String[] tokens = startingLetters.split("[,;/\\s]+");
        for (String token : tokens) {
            String trimmed = token.trim();
            if (trimmed.equals(category) || trimmed.startsWith(category)) {
                return true;
            }
        }
        return startingLetters.contains(category);
    }

    /**
     * Factory creating a placeholder for songs in favorites or sheets that are missing from the catalog.
     */
    @NonNull
    public static Song createUnavailablePlaceholder(@NonNull String songId) {
        String cleanId = songId != null ? songId.trim() : "";
        return new Song(cleanId, "Song " + cleanId + " (Unavailable)", "", "");
    }

    public boolean isUnavailable() {
        return lyrics.isEmpty() && title.contains("(Unavailable)");
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Song song = (Song) o;
        return Objects.equals(id, song.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @NonNull
    @Override
    public String toString() {
        return getDisplayTitle();
    }
}

