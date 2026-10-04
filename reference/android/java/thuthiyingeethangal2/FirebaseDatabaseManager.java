package com.example.thuthiyingeethangal2;

import android.content.Context;
import android.util.Log;

import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;

public class FirebaseDatabaseManager {
    private static DatabaseReference databaseReference;
    private static Context context;

    // Initialize the database reference
    public static void init(Context ctx) {
        context = ctx;
        FirebaseDatabase firebaseDatabase = FirebaseDatabase.getInstance();
        databaseReference = firebaseDatabase.getReference("songs");

        // Log successful database connection
        Log.d("FirebaseDatabaseManager", "Database connected.");
    }

    // Get the database reference safely
    public static synchronized DatabaseReference getDatabaseReference() {
        if (databaseReference == null) {
            databaseReference = FirebaseDatabase.getInstance().getReference("songs");
        }
        return databaseReference;
    }

    // Safe close (no-op: does not call global goOffline, preventing cross-screen disconnection)
    public static void close() {
        Log.d("FirebaseDatabaseManager", "Activity detached from FirebaseDatabaseManager.");
    }
}
