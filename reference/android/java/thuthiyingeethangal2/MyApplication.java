package com.example.thuthiyingeethangal2;

import android.app.Application;

import com.google.firebase.database.FirebaseDatabase;

public class MyApplication extends Application {

    @Override
    public void onCreate() {
        super.onCreate();

        // Enable Firebase Database persistence (Manages Even if Device is Offline)
        FirebaseDatabase.getInstance().setPersistenceEnabled(true);

        // Initialize application-scoped repository and database manager
        com.example.thuthiyingeethangal2.data.SongRepository.init(this);
        FirebaseDatabaseManager.init(this);

        // Initialize user-selected night mode
        com.example.thuthiyingeethangal2.util.ThemeUtils.initNightMode(this);
    }
}
