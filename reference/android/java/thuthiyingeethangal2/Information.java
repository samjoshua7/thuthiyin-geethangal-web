package com.example.thuthiyingeethangal2;

public class Information {
    private String T; // Changed from Title to T
    private String L; // Changed from Lyrics to L
    private String S; // Changed from Slett to S

    public Information() {
    }

    public String getT() {
        return T; // Updated from Title to T
    }

    public void setT(String title) {
        this.T = title; // Update here: Assign the parameter to the class variable
    }

    public String getL() {
        return L; // Updated from Lyrics to L
    }

    public void setL(String lyrics) {
        this.L = lyrics; // Update here: Assign the parameter to the class variable
    }

    public String getS() {
        return S; // Updated from Slett to S
    }

    public void setS(String slett) {
        this.S = slett; // Update here: Assign the parameter to the class variable
    }
}
