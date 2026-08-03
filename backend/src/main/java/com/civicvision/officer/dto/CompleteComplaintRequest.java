package com.civicvision.officer.dto;

public class CompleteComplaintRequest {
    private String resolutionNotes;
    private String resolutionImageUrl;
    private String officerRemarks;
    private Double latitude;
    private Double longitude;

    public CompleteComplaintRequest() {}

    public CompleteComplaintRequest(String resolutionNotes, String resolutionImageUrl, String officerRemarks, Double latitude, Double longitude) {
        this.resolutionNotes = resolutionNotes;
        this.resolutionImageUrl = resolutionImageUrl;
        this.officerRemarks = officerRemarks;
        this.latitude = latitude;
        this.longitude = longitude;
    }

    public String getResolutionNotes() { return resolutionNotes; }
    public void setResolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; }

    public String getResolutionImageUrl() { return resolutionImageUrl; }
    public void setResolutionImageUrl(String resolutionImageUrl) { this.resolutionImageUrl = resolutionImageUrl; }

    public String getOfficerRemarks() { return officerRemarks; }
    public void setOfficerRemarks(String officerRemarks) { this.officerRemarks = officerRemarks; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
}
