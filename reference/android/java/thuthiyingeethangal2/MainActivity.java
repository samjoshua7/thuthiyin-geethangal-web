package com.example.thuthiyingeethangal2;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.Button;
import android.widget.ImageButton;
import android.widget.ImageView;
import android.widget.ProgressBar;
import android.widget.Toast;

import androidx.annotation.NonNull;
import com.example.thuthiyingeethangal2.data.CatalogManager;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.app.AppCompatDelegate;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import com.google.firebase.database.DataSnapshot;
import com.google.firebase.database.DatabaseError;
import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;
import com.google.firebase.database.ValueEventListener;

import android.animation.ValueAnimator;
import android.graphics.LinearGradient;
import android.graphics.Shader;
import android.graphics.Matrix;
import android.os.Bundle;
import android.view.animation.LinearInterpolator;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;

public class MainActivity extends AppCompatActivity implements View.OnClickListener {

    private SharedPreferences sharedPreferences;
    private ImageView updateDataButton, statusButton;
    private static final String PREFS_NAME = "MyPrefs";
    private boolean isConnectedToFirebase = false;
    private static final String LAST_UPDATE_CHECK = "lastUpdateCheck";
    private String appliedPalette;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        com.example.thuthiyingeethangal2.util.ThemeUtils.applyTheme(this);
        appliedPalette = com.example.thuthiyingeethangal2.util.ThemeUtils.getSelectedPalette(this);
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        getOnBackPressedDispatcher().addCallback(this, new androidx.activity.OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                showExitConfirmationDialog();
            }
        });

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        // Initialize SharedPreferences
        sharedPreferences = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);

        // Load current dark mode setting and update UI
        loadSettings();

        ImageButton mBtn1 = findViewById(R.id.content_button);
        mBtn1.setOnClickListener(this);

        updateDataButton = findViewById(R.id.update_data_button);
        updateDataButton.setEnabled(true);
        updateDataButton.setOnClickListener(v -> checkForDataUpdates(true));

        statusButton = findViewById(R.id.status_btn);
        statusButton.setOnClickListener(v -> checkForDataUpdates(true));
        checkFirstVisitAndConnect();


//        TextView versioncode = findViewById(R.id.app_version2_show);
//        Long versioncodetext = sharedPreferences.getLong(LAST_UPDATE_CHECK, 0);
//        String versioncodetext2 = String.valueOf(versioncodetext);
//        versioncode.setText("("+versioncodetext2+")");
    }

    @Override
    public void onClick(View v) {
        Log.i("clicks", "You Clicked B1");
        Intent i = new Intent(MainActivity.this, contents.class);
        establishConnection();
        startActivity(i);
    }

    public void search(View view) {
        Intent intent = new Intent(MainActivity.this, numbersearch.class);
        establishConnection();
        startActivity(intent);
    }

    public void songsheet(View view) {
        Intent intent = new Intent(MainActivity.this, songsheets.class);
        establishConnection();
        startActivity(intent);
    }

    public void youtube(View view) {
        String yt = "https://www.youtube.com/@brorselvaraj?sub_confirmation=1";
        Intent intent = new Intent(Intent.ACTION_VIEW);
        intent.setData(Uri.parse(yt));
        if (intent.resolveActivity(getPackageManager()) != null) {
            startActivity(intent);
        } else {
            Intent browserIntent = new Intent(Intent.ACTION_VIEW, Uri.parse(yt));
            startActivity(browserIntent);
        }
    }

    public void whatsapp(View view) {
        String whatsapp = "https://chat.whatsapp.com/KrdO9ckv89zByIBzK7pphd";
        Intent intent = new Intent(Intent.ACTION_VIEW);
        intent.setData(Uri.parse(whatsapp));
        if (intent.resolveActivity(getPackageManager()) != null) {
            startActivity(intent);
        } else {
            Intent browserIntent = new Intent(Intent.ACTION_VIEW, Uri.parse(whatsapp));
            startActivity(browserIntent);
        }
    }

    private void establishConnection() {
        FirebaseDatabaseManager.init((MyApplication) getApplicationContext());
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        // Do not sever global Firebase connection on onDestroy
    }

    @Override
    protected void onResume() {
        super.onResume();
        String current = com.example.thuthiyingeethangal2.util.ThemeUtils.getSelectedPalette(this);
        if (appliedPalette != null && !appliedPalette.equals(current)) {
            recreate();
        }
    }

    private void showExitConfirmationDialog() {
        new AlertDialog.Builder(this)
                .setMessage("Are you sure you want to exit?")
                .setPositiveButton("Exit", (dialog, which) -> finish())
                .setNegativeButton("Cancel", null)
                .show();
    }

    public void info(View view) {
        Intent intent_info = new Intent(MainActivity.this, info.class);
        startActivity(intent_info);
    }

    public void likedsongs(View view) {
        Intent intent_fav = new Intent(MainActivity.this, likedsongs.class);
        startActivity(intent_fav);
    }

    public void settings(View view) {
        Intent intent_settings = new Intent(MainActivity.this, settings.class);
        startActivity(intent_settings);
    }

    private void loadSettings() {
        boolean isDarkMode = sharedPreferences.getBoolean("darkMode", false);
        applyDarkMode(isDarkMode);
    }

    private void applyDarkMode(boolean isDarkMode) {
        int mode = isDarkMode ? AppCompatDelegate.MODE_NIGHT_YES : AppCompatDelegate.MODE_NIGHT_NO;
        AppCompatDelegate.setDefaultNightMode(mode);
    }

    private boolean isNetworkAvailable() {
        ConnectivityManager connectivityManager = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        NetworkInfo activeNetworkInfo = connectivityManager.getActiveNetworkInfo();
        return activeNetworkInfo != null && activeNetworkInfo.isConnected();
    }

    private void checkFirstVisitAndConnect() {
        boolean isFirstVisit = sharedPreferences.getBoolean("isFirstVisit", true);
        if (isFirstVisit) {
            showConnectionDialog();
        } else {
            checkForDataUpdates();
        }
    }

    private void showConnectionDialog() {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        builder.setTitle("Welcome");
        builder.setMessage("This is your first use. Please ensure you have an active internet connection to proceed.");

        View dialogView = getLayoutInflater().inflate(R.layout.dialog_connection, null);
        ProgressBar progressBar = dialogView.findViewById(R.id.progressBar);
        builder.setView(dialogView);

        builder.setPositiveButton("Try to Connect", null);
        builder.setNegativeButton("Exit", new DialogInterface.OnClickListener() {
            @Override
            public void onClick(DialogInterface dialog, int which) {
                finish();
            }
        });

        AlertDialog dialog = builder.create();
        dialog.setCancelable(false);
        dialog.show();

        // Determine the text color of Exit Button
        Button negativeButton = dialog.getButton(AlertDialog.BUTTON_NEGATIVE);
        int textColor = getResources().getColor(R.color.your_primary_variant_color);
        negativeButton.setTextColor(textColor);

        Button connectButton = dialog.getButton(AlertDialog.BUTTON_POSITIVE);
        connectButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                progressBar.setVisibility(View.VISIBLE);
                if (isNetworkAvailable()) {
                    connectToFirebase(dialog, progressBar);
                } else {
                    progressBar.setVisibility(View.GONE);
                    Toast.makeText(MainActivity.this, "No internet connection available. Please try again.", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    private void connectToFirebase(AlertDialog dialog, ProgressBar progressBar) {
        CatalogManager.getInstance().syncFullCatalogFromServer(new CatalogManager.SyncCallback() {
            @Override
            public void onSuccess(long newVersion) {
                progressBar.setVisibility(View.GONE);
                sharedPreferences.edit().putBoolean("isFirstVisit", false).apply();
                sharedPreferences.edit().putBoolean("isConnectedToFirebase", true).apply();
                sharedPreferences.edit().putLong(LAST_UPDATE_CHECK, newVersion).apply();
                statusButton.setBackgroundColor(Color.parseColor("#005e9b"));
                dialog.dismiss();
                Toast.makeText(MainActivity.this, "Initial synchronization complete. All songs available offline.", Toast.LENGTH_SHORT).show();
            }

            @Override
            public void onError(@NonNull Exception exception) {
                progressBar.setVisibility(View.GONE);
                Toast.makeText(MainActivity.this, "Initial setup failed. Please check connection and try again.", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void checkForDataUpdates() {
        checkForDataUpdates(false);
    }

    private void checkForDataUpdates(boolean isManual) {
        boolean isFirstVisit = sharedPreferences.getBoolean("isFirstVisit", true);
        if (isFirstVisit) {
            return;
        }

        // If local catalog doesn't exist yet, trigger initial download
        if (!CatalogManager.getInstance().hasActiveCatalog()) {
            if (isNetworkAvailable()) {
                CatalogManager.getInstance().syncFullCatalogFromServer(new CatalogManager.SyncCallback() {
                    @Override
                    public void onSuccess(long newVersion) {
                        statusButton.setBackgroundColor(Color.parseColor("#005e9b"));
                        if (isManual) {
                            Toast.makeText(MainActivity.this, getString(R.string.lyrics_up_to_date) + " (v." + newVersion + ")", Toast.LENGTH_SHORT).show();
                        }
                    }

                    @Override
                    public void onError(@NonNull Exception exception) {
                        statusButton.setBackgroundColor(Color.parseColor("#FFA000"));
                    }
                });
            } else {
                statusButton.setBackgroundColor(Color.GRAY);
                if (isManual) {
                    Toast.makeText(MainActivity.this, getString(R.string.no_internet_update), Toast.LENGTH_SHORT).show();
                }
            }
            return;
        }

        if (!isNetworkAvailable()) {
            statusButton.setBackgroundColor(Color.GRAY);
            if (isManual) {
                Toast.makeText(this, getString(R.string.no_internet_update), Toast.LENGTH_SHORT).show();
            }
            return;
        }

        DatabaseReference lastUpdateRef = FirebaseDatabase.getInstance().getReference("lastUpdateTimestamp");
        DatabaseReference alertMsgRef = FirebaseDatabase.getInstance().getReference("alertmsg");

        lastUpdateRef.keepSynced(true);
        alertMsgRef.keepSynced(true);

        lastUpdateRef.addListenerForSingleValueEvent(new ValueEventListener() {
            @Override
            public void onDataChange(DataSnapshot lastUpdateSnapshot) {
                Long newVersion = lastUpdateSnapshot.getValue(Long.class);
                if (newVersion != null) {
                    alertMsgRef.addListenerForSingleValueEvent(new ValueEventListener() {
                        @Override
                        public void onDataChange(DataSnapshot alertMsgSnapshot) {
                            String alertmsgorg = "\n\n" + alertMsgSnapshot.getValue(String.class);
                            String alertmsg = alertmsgorg.replaceAll("\\\\n", "\n");
                            long currentVersion = CatalogManager.getInstance().getInstalledVersion();
                            if (currentVersion == 0L) {
                                currentVersion = sharedPreferences.getLong(LAST_UPDATE_CHECK, 0L);
                            }

                            if (newVersion > currentVersion) {
                                statusButton.setBackgroundColor(Color.parseColor("#FFA000"));
                                showUpdatePopup(newVersion, alertmsg);
                            } else {
                                statusButton.setBackgroundColor(Color.parseColor("#005e9b"));
                                if (isManual) {
                                    Toast.makeText(MainActivity.this, getString(R.string.lyrics_up_to_date) + " (v." + newVersion + ")", Toast.LENGTH_SHORT).show();
                                }
                            }
                        }

                        @Override
                        public void onCancelled(DatabaseError error) {
                            if (isManual) {
                                Toast.makeText(MainActivity.this, "Failed to retrieve alert message. Please try again later.", Toast.LENGTH_SHORT).show();
                            }
                        }
                    });
                } else {
                    Log.e("Firebase", "DataSnapshot or lastUpdateTimestamp does not exist");
                }
            }

            @Override
            public void onCancelled(DatabaseError error) {
                if (isManual) {
                    Toast.makeText(MainActivity.this, "Failed to check for updates. Please try again later.", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    private void showUpdatePopup(Long newVersion, String alertmsg) {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);

        String p_title = "Lyrics Update Available" + " v." + newVersion;
        builder.setTitle(p_title);

        String p_bodytext = "New (Updated) lyrics data is available. Update the Existing data in order to continue using the app!" + alertmsg;
        builder.setMessage(p_bodytext);

        builder.setPositiveButton("Update!", (dialog, which) -> updateLocalData(newVersion));
        builder.setNegativeButton("Exit", (dialog, which) -> finish());

        AlertDialog dialog = builder.create();
        dialog.show();
    }

    public void updateDataFromFirebase(View view) {
        checkForDataUpdates(true);
    }

    private void updateLocalData(Long newVersion) {
        Toast.makeText(MainActivity.this, getString(R.string.update_in_progress), Toast.LENGTH_SHORT).show();
        statusButton.setEnabled(false);

        CatalogManager.getInstance().syncFullCatalogFromServer(new CatalogManager.SyncCallback() {
            @Override
            public void onSuccess(long version) {
                statusButton.setEnabled(true);
                statusButton.setBackgroundColor(Color.parseColor("#005e9b"));
                sharedPreferences.edit().putLong(LAST_UPDATE_CHECK, version).apply();
                Toast.makeText(MainActivity.this, getString(R.string.update_success_toast) + " (v." + version + ")", Toast.LENGTH_SHORT).show();
            }

            @Override
            public void onError(@NonNull Exception exception) {
                statusButton.setEnabled(true);
                statusButton.setBackgroundColor(Color.parseColor("#FFA000"));
                Toast.makeText(MainActivity.this, getString(R.string.update_failed_toast), Toast.LENGTH_LONG).show();
            }
        });
    }
}