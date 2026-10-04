package com.example.thuthiyingeethangal2;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import java.io.Serializable;
import java.util.Date;
import java.util.Objects;

/**
 * Domain model representing a song sheet (bulletin / order of service).
 */
public class SongSheet implements Serializable {
    private final String title;
    private final String date;
    private final String imageUrl;
    private final String id;
    private final Date parsedDate;

    public SongSheet(@Nullable String title, @Nullable String date, @Nullable String imageUrl, @NonNull String id, @Nullable Date parsedDate) {
        this.title = title != null ? title : "";
        this.date = date != null ? date : "";
        this.imageUrl = imageUrl != null ? imageUrl : "";
        this.id = id != null ? id : "";
        this.parsedDate = parsedDate;
    }

    public SongSheet(@Nullable String title, @Nullable String date, @Nullable String imageUrl, @NonNull String id) {
        this(title, date, imageUrl, id, null);
    }

    @NonNull
    public String getTitle() {
        return title;
    }

    @NonNull
    public String getDate() {
        return date;
    }

    @NonNull
    public String getImageUrl() {
        return imageUrl;
    }

    @NonNull
    public String getId() {
        return id;
    }

    @Nullable
    public Date getParsedDate() {
        return parsedDate;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        SongSheet songSheet = (SongSheet) o;
        return Objects.equals(id, songSheet.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}
