package com.civicvision.complaint.dto;

import com.civicvision.complaint.entity.CategoryEnum;
import com.civicvision.complaint.entity.SeverityEnum;
import com.civicvision.complaint.entity.StatusEnum;

import java.util.UUID;

public class UpdateComplaintRequest {
    private CategoryEnum category;
    private SeverityEnum severity;
    private StatusEnum status;
    private Double latitude;
    private Double longitude;
    private String addressText;
    private Long departmentId;
    private Long wardId;
    private UUID assignedOfficerId;
    private String imageUrl;

    public UpdateComplaintRequest() {}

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

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public Long getWardId() { return wardId; }
    public void setWardId(Long wardId) { this.wardId = wardId; }

    public UUID getAssignedOfficerId() { return assignedOfficerId; }
    public void setAssignedOfficerId(UUID assignedOfficerId) { this.assignedOfficerId = assignedOfficerId; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
}
