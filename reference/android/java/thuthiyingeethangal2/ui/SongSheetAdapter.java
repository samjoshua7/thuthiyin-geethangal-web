package com.example.thuthiyingeethangal2.ui;

import android.graphics.drawable.Drawable;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.ProgressBar;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.ListAdapter;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.DataSource;
import com.bumptech.glide.load.engine.DiskCacheStrategy;
import com.bumptech.glide.load.engine.GlideException;
import com.bumptech.glide.request.RequestListener;
import com.bumptech.glide.request.target.Target;
import com.example.thuthiyingeethangal2.R;
import com.example.thuthiyingeethangal2.SongSheet;

import java.util.Objects;

/**
 * ListAdapter for SongSheet items in songsheets.java using DiffUtil.
 */
public class SongSheetAdapter extends ListAdapter<SongSheet, SongSheetAdapter.SheetViewHolder> {

    public interface OnSheetClickListener {
        void onSheetClick(@NonNull SongSheet sheet);
    }

    private final OnSheetClickListener clickListener;

    public SongSheetAdapter(@Nullable OnSheetClickListener clickListener) {
        super(DIFF_CALLBACK);
        this.clickListener = clickListener;
    }

    private static final DiffUtil.ItemCallback<SongSheet> DIFF_CALLBACK = new DiffUtil.ItemCallback<SongSheet>() {
        @Override
        public boolean areItemsTheSame(@NonNull SongSheet oldItem, @NonNull SongSheet newItem) {
            return Objects.equals(oldItem.getId(), newItem.getId());
        }

        @Override
        public boolean areContentsTheSame(@NonNull SongSheet oldItem, @NonNull SongSheet newItem) {
            return Objects.equals(oldItem.getTitle(), newItem.getTitle())
                    && Objects.equals(oldItem.getDate(), newItem.getDate())
                    && Objects.equals(oldItem.getImageUrl(), newItem.getImageUrl());
        }
    };

    @NonNull
    @Override
    public SheetViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_songsheet, parent, false);
        return new SheetViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull SheetViewHolder holder, int position) {
        SongSheet sheet = getItem(position);
        holder.bind(sheet, clickListener);
    }

    public static class SheetViewHolder extends RecyclerView.ViewHolder {
        private final TextView titleView;
        private final TextView dateView;
        private final ImageView imageView;
        private final ProgressBar progressBar;

        public SheetViewHolder(@NonNull View itemView) {
            super(itemView);
            titleView = itemView.findViewById(R.id.ss_title);
            dateView = itemView.findViewById(R.id.ss_date);
            imageView = itemView.findViewById(R.id.ss_image);
            progressBar = itemView.findViewById(R.id.ss_pbar);
        }

        public void bind(@NonNull SongSheet sheet, @Nullable OnSheetClickListener listener) {
            titleView.setText(sheet.getTitle());
            dateView.setText("Published Date: " + (sheet.getDate() != null ? sheet.getDate() : ""));

            // Clear any pending request from recycled view to prevent ghost/stale images
            Glide.with(itemView.getContext()).clear(imageView);

            if (sheet.getImageUrl() != null && !sheet.getImageUrl().trim().isEmpty()) {
                if (progressBar != null) {
                    progressBar.setVisibility(View.VISIBLE);
                }

                Glide.with(itemView.getContext())
                        .load(sheet.getImageUrl().trim())
                        .diskCacheStrategy(DiskCacheStrategy.DATA)
                        .override(600, 600)
                        .error(R.drawable.ic_broken_image)
                        .listener(new RequestListener<Drawable>() {
                            @Override
                            public boolean onLoadFailed(@Nullable GlideException e, Object model,
                                                        Target<Drawable> target, boolean isFirstResource) {
                                if (progressBar != null) {
                                    progressBar.setVisibility(View.GONE);
                                }
                                return false; // allow Glide to show error drawable
                            }

                            @Override
                            public boolean onResourceReady(Drawable resource, Object model,
                                                           Target<Drawable> target, DataSource dataSource,
                                                           boolean isFirstResource) {
                                if (progressBar != null) {
                                    progressBar.setVisibility(View.GONE);
                                }
                                return false; // allow Glide to set resource
                            }
                        })
                        .into(imageView);
            } else {
                if (progressBar != null) {
                    progressBar.setVisibility(View.GONE);
                }
                imageView.setImageResource(R.drawable.ic_broken_image);
            }

            itemView.setOnClickListener(v -> {
                if (listener != null) {
                    listener.onSheetClick(sheet);
                }
            });
        }
    }
}
