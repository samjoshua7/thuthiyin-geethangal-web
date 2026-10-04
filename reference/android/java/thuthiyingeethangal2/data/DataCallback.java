package com.example.thuthiyingeethangal2.data;

import androidx.annotation.NonNull;

/**
 * Generic callback interface for asynchronous repository operations.
 */
public interface DataCallback<T> {
    void onSuccess(T data);
    void onError(@NonNull Exception exception);
}
