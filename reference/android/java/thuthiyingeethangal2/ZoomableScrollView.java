package com.example.thuthiyingeethangal2;
import android.content.Context;
import android.content.SharedPreferences;
import android.preference.PreferenceManager;

import android.util.AttributeSet;
import android.util.TypedValue;
import android.view.MotionEvent;
import android.view.ScaleGestureDetector;
import android.view.View;
import android.widget.ScrollView;
import android.widget.TextView;

import androidx.core.view.MotionEventCompat;

public class ZoomableScrollView extends ScrollView {

    private ScaleGestureDetector scaleGestureDetector;
    private TextView textView;

    private static final long ZOOM_DELAY = 100; // Adjust this delay as needed
    private boolean isZooming = false;

    private final Runnable zoomRunnable = new Runnable() {
        @Override
        public void run() {
            isZooming = false;
            applyZoom(1.0f); // Pass a default scaling factor of 1.0f
        }
    };


    public ZoomableScrollView(Context context, AttributeSet attrs) {
        super(context, attrs);
        scaleGestureDetector = new ScaleGestureDetector(context, new SimpleOnScaleGestureListener());
    }

    @Override
    public boolean onTouchEvent(MotionEvent event) {
        scaleGestureDetector.onTouchEvent(event);
        int action = MotionEventCompat.getActionMasked(event);
        switch (action) {
            case MotionEvent.ACTION_DOWN:
                // Cancel any pending zoom action
                removeCallbacks(zoomRunnable);
                isZooming = false;
                break;
            case MotionEvent.ACTION_UP:
                // Start zoom action after a delay if zooming was detected
                if (isZooming) {
                    postDelayed(zoomRunnable, ZOOM_DELAY);
                }
                break;
        }
        return super.onTouchEvent(event);
    }

    public void setTextView(TextView textView) {
        this.textView = textView;
        textView.setOnTouchListener(new OnTouchListener() {
            @Override
            public boolean onTouch(View v, MotionEvent event) {
                if (event.getPointerCount() == 1) {
                    // Handle single pointer events
                    switch (MotionEventCompat.getActionMasked(event)) {
                        case MotionEvent.ACTION_DOWN:
                            // Handle single pointer down event
                            break;
                        case MotionEvent.ACTION_MOVE:
                            // Handle single pointer move event
                            break;
                        case MotionEvent.ACTION_UP:
                            // Handle single pointer up event
                            break;
                    }
                } else { // When two pointers are present
                    switch (event.getAction()) {
                        case MotionEvent.ACTION_DOWN:
                        case MotionEvent.ACTION_MOVE:
                            getParent().requestDisallowInterceptTouchEvent(true);
                            scaleGestureDetector.onTouchEvent(event);
                            isZooming = true; // Indicate that zooming is in progress
                            break;
                        case MotionEvent.ACTION_UP:
                            getParent().requestDisallowInterceptTouchEvent(false);
                            break;
                    }
                }
                return true;
            }
        });
    }

    private class SimpleOnScaleGestureListener extends ScaleGestureDetector.SimpleOnScaleGestureListener {
        @Override
        public boolean onScale(ScaleGestureDetector detector) {
            float scaleFactor = detector.getScaleFactor(); // Get the scaling factor from the detector
            applyZoom(scaleFactor); // Pass the scaling factor to the applyZoom method
            return true;
        }
    }


    private void applyZoom(float scaleFactor) {
        float size = textView.getTextSize();

        // Adjust the scaling factor to slow down zooming
        float slowDownFactor = 0.005f; // Adjust this factor as needed

        // Determine the direction of zooming
        float factor;
        if (scaleFactor > 1.0f) {
            factor = 1.0f + scaleFactor * slowDownFactor; // Zoom in
        } else {
            factor = 1.0f - scaleFactor * slowDownFactor; // Zoom out
        }

        size *= factor;

        textView.setTextSize(TypedValue.COMPLEX_UNIT_PX, size);

        // Remembering the favorable text size (optional)
        SharedPreferences preferences = PreferenceManager.getDefaultSharedPreferences(getContext());
        SharedPreferences.Editor editor = preferences.edit();
        editor.putFloat("TEXT_SIZE", size);
        editor.apply();
    }







}
