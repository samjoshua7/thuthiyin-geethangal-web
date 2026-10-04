package com.example.thuthiyingeethangal2.ui;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.ListAdapter;
import androidx.recyclerview.widget.RecyclerView;

import com.example.thuthiyingeethangal2.R;
import com.example.thuthiyingeethangal2.data.Song;

import java.util.Objects;

/**
 * High-performance ListAdapter for rendering Songs using DiffUtil.
 * Prevents full-list invalidations and binds directly to typed Song models.
 */
public class SongListAdapter extends ListAdapter<Song, SongListAdapter.SongViewHolder> {

    public interface OnSongClickListener {
        void onSongClick(@NonNull Song song);
    }

    public interface NumberFormatter {
        String formatNumber(@NonNull Song song, int position);
    }

    private final OnSongClickListener clickListener;
    private final boolean showSongNumber;
    private final NumberFormatter numberFormatter;

    public SongListAdapter(@Nullable OnSongClickListener clickListener) {
        this(clickListener, true, null);
    }

    public SongListAdapter(@Nullable OnSongClickListener clickListener, boolean showSongNumber) {
        this(clickListener, showSongNumber, null);
    }

    public SongListAdapter(@Nullable OnSongClickListener clickListener, boolean showSongNumber, @Nullable NumberFormatter numberFormatter) {
        super(DIFF_CALLBACK);
        this.clickListener = clickListener;
        this.showSongNumber = showSongNumber;
        this.numberFormatter = numberFormatter;
    }

    private static final DiffUtil.ItemCallback<Song> DIFF_CALLBACK = new DiffUtil.ItemCallback<Song>() {
        @Override
        public boolean areItemsTheSame(@NonNull Song oldItem, @NonNull Song newItem) {
            return Objects.equals(oldItem.getId(), newItem.getId());
        }

        @Override
        public boolean areContentsTheSame(@NonNull Song oldItem, @NonNull Song newItem) {
            return Objects.equals(oldItem.getTitle(), newItem.getTitle())
                    && Objects.equals(oldItem.getLyrics(), newItem.getLyrics());
        }
    };

    @NonNull
    @Override
    public SongViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_song_row, parent, false);
        return new SongViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull SongViewHolder holder, int position) {
        Song song = getItem(position);
        holder.bind(song, position, clickListener, showSongNumber, numberFormatter);
    }

    public static class SongViewHolder extends RecyclerView.ViewHolder {
        private final TextView numberView;
        private final TextView titleView;

        public SongViewHolder(@NonNull View itemView) {
            super(itemView);
            numberView = itemView.findViewById(R.id.song_row_number);
            titleView = itemView.findViewById(R.id.song_row_title);
        }

        public void bind(@NonNull Song song, int position, @Nullable OnSongClickListener listener, boolean showNumber, @Nullable NumberFormatter formatter) {
            if (showNumber) {
                String numText = (formatter != null) ? formatter.formatNumber(song, position) : song.getId();
                if (numText != null && !numText.isEmpty()) {
                    numberView.setVisibility(View.VISIBLE);
                    numberView.setText(numText);
                } else {
                    numberView.setVisibility(View.GONE);
                }
            } else {
                numberView.setVisibility(View.GONE);
            }

            titleView.setText(song.getTitle());

            itemView.setOnClickListener(v -> {
                if (listener != null) {
                    listener.onSongClick(song);
                }
            });
        }
    }
}
