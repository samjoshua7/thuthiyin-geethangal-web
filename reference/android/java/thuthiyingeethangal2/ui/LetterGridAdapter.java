package com.example.thuthiyingeethangal2.ui;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.recyclerview.widget.RecyclerView;

import com.example.thuthiyingeethangal2.R;

import java.util.ArrayList;
import java.util.List;

/**
 * Data-driven adapter for the Tamil/Malayalam letter navigation index.
 * Supports dynamic availability styling, counts, and non-navigating feedback for empty categories.
 */
public class LetterGridAdapter extends RecyclerView.Adapter<LetterGridAdapter.LetterViewHolder> {

    public static class LetterItem {
        public final String displayLabel;
        public final String letterKey;
        public final int spanSize;
        public final int count;
        public final boolean isAvailable;

        public LetterItem(String displayLabel, String letterKey, int spanSize, int count, boolean isAvailable) {
            this.displayLabel = displayLabel;
            this.letterKey = letterKey;
            this.spanSize = spanSize;
            this.count = count;
            this.isAvailable = isAvailable;
        }

        public LetterItem(String displayLabel, String letterKey, int spanSize) {
            this(displayLabel, letterKey, spanSize, 0, true);
        }
    }

    public interface OnLetterClickListener {
        void onLetterClick(@NonNull LetterItem item);
    }

    private final List<LetterItem> items = new ArrayList<>();
    private final OnLetterClickListener clickListener;

    public LetterGridAdapter(@NonNull List<LetterItem> items, @Nullable OnLetterClickListener clickListener) {
        this.items.addAll(items);
        this.clickListener = clickListener;
    }

    public void updateItems(@NonNull List<LetterItem> newItems) {
        this.items.clear();
        this.items.addAll(newItems);
        notifyDataSetChanged();
    }

    public int getSpanSize(int position) {
        if (position >= 0 && position < items.size()) {
            return items.get(position).spanSize;
        }
        return 1;
    }

    @NonNull
    @Override
    public LetterViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_letter_grid, parent, false);
        return new LetterViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull LetterViewHolder holder, int position) {
        LetterItem item = items.get(position);
        holder.bind(item, clickListener);
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    public static class LetterViewHolder extends RecyclerView.ViewHolder {
        private final Button button;

        public LetterViewHolder(@NonNull View itemView) {
            super(itemView);
            button = itemView.findViewById(R.id.letter_button);
        }

        public void bind(@NonNull LetterItem item, @Nullable OnLetterClickListener listener) {
            button.setText(item.displayLabel);
            if (item.displayLabel.length() > 3) {
                button.setTextSize(15f);
            } else {
                button.setTextSize(20f);
            }

            // Visual availability styling
            if (item.isAvailable) {
                button.setAlpha(1.0f);
            } else {
                button.setAlpha(0.38f);
            }

            button.setOnClickListener(v -> {
                if (listener != null) {
                    listener.onLetterClick(item);
                }
            });
        }
    }
}
