package com.civicvision.complaint.dto;

import com.civicvision.complaint.entity.CategoryEnum;
import com.civicvision.complaint.entity.SeverityEnum;
import com.civicvision.complaint.entity.StatusEnum;

import java.time.OffsetDateTime;
import java.util.UUID;

public class ComplaintResponse {
    private UUID id;
    private String ticketNumber;
    private UUID citizenId;
    private String citizenName;
    private CategoryEnum category;
    private SeverityEnum severity;
    private StatusEnum status;
    private Double latitude;
    private Double longitude;
    private String addressText;
    private String imageUrl;
    private Long departmentId;
    private Long wardId;
    private UUID assignedOfficerId;
    private Boolean accepted;
    private String resolutionNotes;
    private String resolutionImageUrl;
    private String officerRemarks;
    private Boolean isDuplicate;
    private OffsetDateTime slaDueAt;
    private OffsetDateTime resolvedAt;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
    private String title;
    private String description;
    private Integer upvoteCount;
    private String street;
    private String area;
    private String city;
    private String state;
    private String pincode;
    private Integer estimatedResolutionDays;

    public ComplaintResponse() {}

    public ComplaintResponse(UUID id, String ticketNumber, UUID citizenId, String citizenName,
                             CategoryEnum category, SeverityEnum severity, StatusEnum status,
                             Double latitude, Double longitude, String addressText, String imageUrl,
                             Long departmentId, Long wardId, UUID assignedOfficerId, Boolean accepted,
                             String resolutionNotes, String resolutionImageUrl, String officerRemarks,
                             Boolean isDuplicate, OffsetDateTime slaDueAt, OffsetDateTime resolvedAt,
                             OffsetDateTime createdAt, OffsetDateTime updatedAt) {
        this.id = id;
        this.ticketNumber = ticketNumber;
        this.citizenId = citizenId;
        this.citizenName = citizenName;
        this.category = category;
        this.severity = severity;
        this.status = status;
        this.latitude = latitude;
        this.longitude = longitude;
        this.addressText = addressText;
        this.imageUrl = imageUrl;
        this.departmentId = departmentId;
        this.wardId = wardId;
        this.assignedOfficerId = assignedOfficerId;
        this.accepted = accepted;
        this.resolutionNotes = resolutionNotes;
        this.resolutionImageUrl = resolutionImageUrl;
        this.officerRemarks = officerRemarks;
        this.isDuplicate = isDuplicate;
        this.slaDueAt = slaDueAt;
        this.resolvedAt = resolvedAt;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getTicketNumber() { return ticketNumber; }
    public void setTicketNumber(String ticketNumber) { this.ticketNumber = ticketNumber; }

    public UUID getCitizenId() { return citizenId; }
    public void setCitizenId(UUID citizenId) { this.citizenId = citizenId; }

    public String getCitizenName() { return citizenName; }
    public void setCitizenName(String citizenName) { this.citizenName = citizenName; }

    public CategoryEnum getCategory() { return category; }
    public void setCategory(CategoryEnum category) { this.category = category; }

    public SeverityEnum getSeverity() { return severity; }
    public void setSeverity(SeverityEnum severity) { this.severity = severity; }

    public StatusEnum getStatus() { return status; }
    public void setStatus(StatusEnum status) { this.status = status; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getAddressText() { return addressText; }
    public void setAddressText(String addressText) { this.addressText = addressText; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public Long getWardId() { return wardId; }
    public void setWardId(Long wardId) { this.wardId = wardId; }

    public UUID getAssignedOfficerId() { return assignedOfficerId; }
    public void setAssignedOfficerId(UUID assignedOfficerId) { this.assignedOfficerId = assignedOfficerId; }

    public Boolean getAccepted() { return accepted; }
    public void setAccepted(Boolean accepted) { this.accepted = accepted; }

    public String getResolutionNotes() { return resolutionNotes; }
    public void setResolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; }

    public String getResolutionImageUrl() { return resolutionImageUrl; }
    public void setResolutionImageUrl(String resolutionImageUrl) { this.resolutionImageUrl = resolutionImageUrl; }

    public String getOfficerRemarks() { return officerRemarks; }
    public void setOfficerRemarks(String officerRemarks) { this.officerRemarks = officerRemarks; }

    public Boolean getIsDuplicate() { return isDuplicate; }
    public void setIsDuplicate(Boolean isDuplicate) { this.isDuplicate = isDuplicate; }

    public OffsetDateTime getSlaDueAt() { return slaDueAt; }
    public void setSlaDueAt(OffsetDateTime slaDueAt) { this.slaDueAt = slaDueAt; }

    public OffsetDateTime getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(OffsetDateTime resolvedAt) { this.resolvedAt = resolvedAt; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getUpvoteCount() { return upvoteCount; }
    public void setUpvoteCount(Integer upvoteCount) { this.upvoteCount = upvoteCount; }

    public String getStreet() { return street; }
    public void setStreet(String street) { this.street = street; }

    public String getArea() { return area; }
    public void setArea(String area) { this.area = area; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getPincode() { return pincode; }
    public void setPincode(String pincode) { this.pincode = pincode; }

    public Integer getEstimatedResolutionDays() { return estimatedResolutionDays; }
    public void setEstimatedResolutionDays(Integer estimatedResolutionDays) { this.estimatedResolutionDays = estimatedResolutionDays; }

    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private UUID id;
        private String ticketNumber;
        private UUID citizenId;
        private String citizenName;
        private CategoryEnum category;
        private SeverityEnum severity;
        private StatusEnum status;
        private Double latitude;
        private Double longitude;
        private String addressText;
        private String imageUrl;
        private Long departmentId;
        private Long wardId;
        private UUID assignedOfficerId;
        private Boolean accepted;
        private String resolutionNotes;
        private String resolutionImageUrl;
        private String officerRemarks;
        private Boolean isDuplicate;
        private OffsetDateTime slaDueAt;
        private OffsetDateTime resolvedAt;
        private OffsetDateTime createdAt;
        private OffsetDateTime updatedAt;

        public Builder id(UUID id) { this.id = id; return this; }
        public Builder ticketNumber(String ticketNumber) { this.ticketNumber = ticketNumber; return this; }
        public Builder citizenId(UUID citizenId) { this.citizenId = citizenId; return this; }
        public Builder citizenName(String citizenName) { this.citizenName = citizenName; return this; }
        public Builder category(CategoryEnum category) { this.category = category; return this; }
        public Builder severity(SeverityEnum severity) { this.severity = severity; return this; }
        public Builder status(StatusEnum status) { this.status = status; return this; }
        public Builder latitude(Double latitude) { this.latitude = latitude; return this; }
        public Builder longitude(Double longitude) { this.longitude = longitude; return this; }
        public Builder addressText(String addressText) { this.addressText = addressText; return this; }
        public Builder imageUrl(String imageUrl) { this.imageUrl = imageUrl; return this; }
        public Builder departmentId(Long departmentId) { this.departmentId = departmentId; return this; }
        public Builder wardId(Long wardId) { this.wardId = wardId; return this; }
        public Builder assignedOfficerId(UUID assignedOfficerId) { this.assignedOfficerId = assignedOfficerId; return this; }
        public Builder accepted(Boolean accepted) { this.accepted = accepted; return this; }
        public Builder resolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; return this; }
        public Builder resolutionImageUrl(String resolutionImageUrl) { this.resolutionImageUrl = resolutionImageUrl; return this; }
        public Builder officerRemarks(String officerRemarks) { this.officerRemarks = officerRemarks; return this; }
        public Builder isDuplicate(Boolean isDuplicate) { this.isDuplicate = isDuplicate; return this; }
        public Builder slaDueAt(OffsetDateTime slaDueAt) { this.slaDueAt = slaDueAt; return this; }
        public Builder resolvedAt(OffsetDateTime resolvedAt) { this.resolvedAt = resolvedAt; return this; }
        public Builder createdAt(OffsetDateTime createdAt) { this.createdAt = createdAt; return this; }
        public Builder updatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; return this; }

        public ComplaintResponse build() {
            return new ComplaintResponse(id, ticketNumber, citizenId, citizenName, category, severity, status,
                    latitude, longitude, addressText, imageUrl, departmentId, wardId, assignedOfficerId,
                    accepted, resolutionNotes, resolutionImageUrl, officerRemarks, isDuplicate, slaDueAt,
                    resolvedAt, createdAt, updatedAt);
        }
    }
}
