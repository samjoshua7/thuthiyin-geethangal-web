package com.example.thuthiyingeethangal2;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import com.google.firebase.database.DataSnapshot;
import com.google.firebase.database.DatabaseError;
import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;
import com.google.firebase.database.ValueEventListener;

public class numbersearch extends AppCompatActivity {

    private Long maxTamNumber = 0L;
    private Long maxMalNumber = 0L;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        com.example.thuthiyingeethangal2.util.ThemeUtils.applyTheme(this);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_numbersearch);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        getOnBackPressedDispatcher().addCallback(this, new androidx.activity.OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                finish();
            }
        });

        // Fetch the maxTamNumber and maxMalNumber from Firebase
        fetchMaxSongNumbers();

        //To show user how many active songs are there!
//        TextView display = findViewById(R.id.textView4);
//        String displayText = "   Tamil          ==> 001 to "+maxTamNumber+"\n   Malayalam ==> 701 to "+maxMalNumber;
//        display.setText(displayText);

        Button searchButton = findViewById(R.id.search_btn);
        EditText editTextNumber = findViewById(R.id.editTextNumber);

        // Request focus for the EditText
        editTextNumber.requestFocus();

        searchButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                String songNumberStr = editTextNumber.getText().toString().trim();

                if (songNumberStr.length() == 0) {
                    Toast.makeText(numbersearch.this, "Please enter a Song number", Toast.LENGTH_SHORT).show();
                    return;
                } else if (songNumberStr.length() == 1) {
                    songNumberStr = "00" + songNumberStr;
                } else if (songNumberStr.length() == 2) {
                    songNumberStr = "0" + songNumberStr;
                } else if (songNumberStr.length() == 4) {
                    Toast.makeText(numbersearch.this, "Enter a Valid Song number", Toast.LENGTH_SHORT).show();
                    return;
                }

                int songNumber;
                try {
                    songNumber = Integer.parseInt(songNumberStr);
                } catch (NumberFormatException e) {
                    Toast.makeText(numbersearch.this, "Please enter a valid number", Toast.LENGTH_SHORT).show();
                    return;
                }

                // Check if the song number is within the valid range
                if ((songNumber >= 1 && songNumber <= maxTamNumber) || (songNumber >= 701 && songNumber <= maxMalNumber)) {
                    // Create an Intent to start the SongView activity
                    Intent intent = new Intent(numbersearch.this, songview.class);
                    // Pass the entered song number as an extra
                    intent.putExtra("selected_song_number", songNumberStr);
                    intent.putExtra("source_activity", "number"); // For the first input activity
                    // Start the SongView activity
                    startActivity(intent);
                } else {
                    // Show an error message if the song number is out of range
                    Toast.makeText(numbersearch.this, "No song found with this number", Toast.LENGTH_SHORT).show();
                }
            }
        });


        //------------------------Code for Go back Button--------------------------
        ImageView backButton = findViewById(R.id.back_btn);

        backButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                // Finish the current activity and go back to the previous one
                finish();
            }
        });
        //------------------------Code for Go back Button--------------------------

    }

    private void fetchMaxSongNumbers() {
        if (com.example.thuthiyingeethangal2.data.CatalogManager.getInstance().hasActiveCatalog()) {
            maxTamNumber = com.example.thuthiyingeethangal2.data.CatalogManager.getInstance().getMaxTamNumber();
            maxMalNumber = com.example.thuthiyingeethangal2.data.CatalogManager.getInstance().getMaxMalNumber();
            updateDisplay();
        }

        DatabaseReference maxTamRef = FirebaseDatabase.getInstance().getReference("maxTamNumber");
        DatabaseReference maxMalRef = FirebaseDatabase.getInstance().getReference("maxMalNumber");


        maxTamRef.addListenerForSingleValueEvent(new ValueEventListener() {
            @Override
            public void onDataChange(DataSnapshot dataSnapshot) {
                if (dataSnapshot.exists()) {
                    maxTamNumber = dataSnapshot.getValue(Long.class);
                    updateDisplay(); // Call this method to update the TextView after fetching maxTamNumber
                }
            }

            @Override
            public void onCancelled(DatabaseError databaseError) {
                Toast.makeText(numbersearch.this, "Failed to retrieve max Tamil song number.", Toast.LENGTH_SHORT).show();
            }
        });

        maxMalRef.addListenerForSingleValueEvent(new ValueEventListener() {
            @Override
            public void onDataChange(DataSnapshot dataSnapshot) {
                if (dataSnapshot.exists()) {
                    maxMalNumber = dataSnapshot.getValue(Long.class);
                    updateDisplay(); // Call this method to update the TextView after fetching maxMalNumber
                }
            }

            @Override
            public void onCancelled(DatabaseError databaseError) {
                Toast.makeText(numbersearch.this, "Failed to retrieve max Malayalam song number.", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void updateDisplay() {
        TextView display = findViewById(R.id.textView4);
        String displayText = "   Tamil          ==> 001 to " + maxTamNumber + "\n   Malayalam ==> 701 to " + maxMalNumber;
        display.setText(displayText);
    }


    @Override
    public void onDestroy() {
        super.onDestroy();
    }
}