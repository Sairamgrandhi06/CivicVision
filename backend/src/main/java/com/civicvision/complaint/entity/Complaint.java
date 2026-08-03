package com.civicvision.complaint.entity;

import com.civicvision.auth.entity.User;
import jakarta.persistence.*;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "complaints")
public class Complaint {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "ticket_number", nullable = false, unique = true, length = 50)
    private String ticketNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "citizen_id", nullable = false)
    private User citizen;

    @Enumerated(EnumType.STRING)
    @Column(name = "category", nullable = false)
    private CategoryEnum category;

    @Enumerated(EnumType.STRING)
    @Column(name = "severity", nullable = false)
    private SeverityEnum severity = SeverityEnum.MEDIUM;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private StatusEnum status = StatusEnum.SUBMITTED;

    /** Latitude stored as plain DOUBLE – no PostGIS required */
    @Column(name = "latitude")
    private Double latitude;

    /** Longitude stored as plain DOUBLE – no PostGIS required */
    @Column(name = "longitude")
    private Double longitude;

    @Column(name = "title", length = 255)
    private String title;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "upvote_count")
    private Integer upvoteCount = 0;

    @Column(name = "street", length = 255)
    private String street;

    @Column(name = "area", length = 255)
    private String area;

    @Column(name = "city", length = 255)
    private String city;

    @Column(name = "state", length = 255)
    private String state;

    @Column(name = "pincode", length = 20)
    private String pincode;

    @Column(name = "estimated_resolution_days")
    private Integer estimatedResolutionDays;

    @Column(name = "address_text", columnDefinition = "TEXT")
    private String addressText;

    @Column(name = "image_url", length = 1024)
    private String imageUrl;

    @Column(name = "department_id")
    private Long departmentId;

    @Column(name = "ward_id")
    private Long wardId;

    @Column(name = "assigned_officer_id")
    private UUID assignedOfficerId;

    @Column(name = "is_duplicate", nullable = false)
    private Boolean isDuplicate = false;

    @Column(name = "master_complaint_id")
    private UUID masterComplaintId;

    @Column(name = "sla_due_at")
    private OffsetDateTime slaDueAt;

    @Column(name = "resolved_at")
    private OffsetDateTime resolvedAt;

    @Column(name = "resolution_notes", columnDefinition = "TEXT")
    private String resolutionNotes;

    @Column(name = "resolution_image_url", length = 1024)
    private String resolutionImageUrl;

    @Column(name = "officer_remarks", columnDefinition = "TEXT")
    private String officerRemarks;

    @Column(name = "accepted")
    private Boolean accepted = false;

    @Column(name = "is_deleted", nullable = false)
    private Boolean isDeleted = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt = OffsetDateTime.now();

    public Complaint() {}

    public Complaint(UUID id, String ticketNumber, User citizen, CategoryEnum category,
                     SeverityEnum severity, StatusEnum status, Double latitude, Double longitude,
                     String addressText, String imageUrl, Long departmentId, Long wardId, UUID assignedOfficerId,
                     Boolean isDuplicate, UUID masterComplaintId, OffsetDateTime slaDueAt,
                     OffsetDateTime resolvedAt, Boolean isDeleted,
                     OffsetDateTime createdAt, OffsetDateTime updatedAt) {
        this.id = id;
        this.ticketNumber = ticketNumber;
        this.citizen = citizen;
        this.category = category;
        this.severity = severity != null ? severity : SeverityEnum.MEDIUM;
        this.status = status != null ? status : StatusEnum.SUBMITTED;
        this.latitude = latitude;
        this.longitude = longitude;
        this.addressText = addressText;
        this.imageUrl = imageUrl;
        this.departmentId = departmentId;
        this.wardId = wardId;
        this.assignedOfficerId = assignedOfficerId;
        this.isDuplicate = isDuplicate != null ? isDuplicate : false;
        this.masterComplaintId = masterComplaintId;
        this.slaDueAt = slaDueAt;
        this.resolvedAt = resolvedAt;
        this.isDeleted = isDeleted != null ? isDeleted : false;
        this.createdAt = createdAt != null ? createdAt : OffsetDateTime.now();
        this.updatedAt = updatedAt != null ? updatedAt : OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getTicketNumber() { return ticketNumber; }
    public void setTicketNumber(String ticketNumber) { this.ticketNumber = ticketNumber; }
    public User getCitizen() { return citizen; }
    public void setCitizen(User citizen) { this.citizen = citizen; }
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
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Integer getUpvoteCount() { return upvoteCount != null ? upvoteCount : 0; }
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
    public Boolean getIsDuplicate() { return isDuplicate; }
    public void setIsDuplicate(Boolean isDuplicate) { this.isDuplicate = isDuplicate; }
    public UUID getMasterComplaintId() { return masterComplaintId; }
    public void setMasterComplaintId(UUID masterComplaintId) { this.masterComplaintId = masterComplaintId; }
    public OffsetDateTime getSlaDueAt() { return slaDueAt; }
    public void setSlaDueAt(OffsetDateTime slaDueAt) { this.slaDueAt = slaDueAt; }
    public OffsetDateTime getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(OffsetDateTime resolvedAt) { this.resolvedAt = resolvedAt; }
    public String getResolutionNotes() { return resolutionNotes; }
    public void setResolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; }
    public String getResolutionImageUrl() { return resolutionImageUrl; }
    public void setResolutionImageUrl(String resolutionImageUrl) { this.resolutionImageUrl = resolutionImageUrl; }
    public String getOfficerRemarks() { return officerRemarks; }
    public void setOfficerRemarks(String officerRemarks) { this.officerRemarks = officerRemarks; }
    public Boolean getAccepted() { return accepted; }
    public void setAccepted(Boolean accepted) { this.accepted = accepted; }
    public Boolean getIsDeleted() { return isDeleted; }
    public void setIsDeleted(Boolean isDeleted) { this.isDeleted = isDeleted; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private UUID id;
        private String ticketNumber;
        private User citizen;
        private CategoryEnum category;
        private SeverityEnum severity = SeverityEnum.MEDIUM;
        private StatusEnum status = StatusEnum.SUBMITTED;
        private Double latitude;
        private Double longitude;
        private String addressText;
        private String imageUrl;
        private Long departmentId;
        private Long wardId;
        private UUID assignedOfficerId;
        private Boolean isDuplicate = false;
        private UUID masterComplaintId;
        private OffsetDateTime slaDueAt;
        private OffsetDateTime resolvedAt;
        private Boolean isDeleted = false;
        private OffsetDateTime createdAt = OffsetDateTime.now();
        private OffsetDateTime updatedAt = OffsetDateTime.now();

        public Builder id(UUID id) { this.id = id; return this; }
        public Builder ticketNumber(String ticketNumber) { this.ticketNumber = ticketNumber; return this; }
        public Builder citizen(User citizen) { this.citizen = citizen; return this; }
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
        public Builder isDuplicate(Boolean isDuplicate) { this.isDuplicate = isDuplicate; return this; }
        public Builder masterComplaintId(UUID masterComplaintId) { this.masterComplaintId = masterComplaintId; return this; }
        public Builder slaDueAt(OffsetDateTime slaDueAt) { this.slaDueAt = slaDueAt; return this; }
        public Builder resolvedAt(OffsetDateTime resolvedAt) { this.resolvedAt = resolvedAt; return this; }
        public Builder isDeleted(Boolean isDeleted) { this.isDeleted = isDeleted; return this; }
        public Builder createdAt(OffsetDateTime createdAt) { this.createdAt = createdAt; return this; }
        public Builder updatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; return this; }

        public Complaint build() {
            return new Complaint(id, ticketNumber, citizen, category, severity, status,
                    latitude, longitude, addressText, imageUrl, departmentId, wardId, assignedOfficerId,
                    isDuplicate, masterComplaintId, slaDueAt, resolvedAt, isDeleted, createdAt, updatedAt);
        }
    }
}
