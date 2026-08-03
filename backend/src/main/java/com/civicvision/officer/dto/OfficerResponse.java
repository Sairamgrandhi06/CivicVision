package com.civicvision.officer.dto;

import java.util.UUID;

public class OfficerResponse {
    private UUID id;
    private UUID userId;
    private String fullName;
    private String email;
    private String phoneNumber;
    private String badgeNumber;
    private Long departmentId;
    private Long wardId;
    private Boolean isAvailable;
    private Integer totalAssignedComplaints;
    private Integer totalResolvedComplaints;

    public OfficerResponse() {}

    public OfficerResponse(UUID id, UUID userId, String fullName, String email, String phoneNumber, String badgeNumber, Long departmentId, Long wardId, Boolean isAvailable, Integer totalAssignedComplaints, Integer totalResolvedComplaints) {
        this.id = id;
        this.userId = userId;
        this.fullName = fullName;
        this.email = email;
        this.phoneNumber = phoneNumber;
        this.badgeNumber = badgeNumber;
        this.departmentId = departmentId;
        this.wardId = wardId;
        this.isAvailable = isAvailable;
        this.totalAssignedComplaints = totalAssignedComplaints;
        this.totalResolvedComplaints = totalResolvedComplaints;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public String getBadgeNumber() { return badgeNumber; }
    public void setBadgeNumber(String badgeNumber) { this.badgeNumber = badgeNumber; }

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public Long getWardId() { return wardId; }
    public void setWardId(Long wardId) { this.wardId = wardId; }

    public Boolean getIsAvailable() { return isAvailable; }
    public void setIsAvailable(Boolean isAvailable) { this.isAvailable = isAvailable; }

    public Integer getTotalAssignedComplaints() { return totalAssignedComplaints; }
    public void setTotalAssignedComplaints(Integer totalAssignedComplaints) { this.totalAssignedComplaints = totalAssignedComplaints; }

    public Integer getTotalResolvedComplaints() { return totalResolvedComplaints; }
    public void setTotalResolvedComplaints(Integer totalResolvedComplaints) { this.totalResolvedComplaints = totalResolvedComplaints; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private UUID id;
        private UUID userId;
        private String fullName;
        private String email;
        private String phoneNumber;
        private String badgeNumber;
        private Long departmentId;
        private Long wardId;
        private Boolean isAvailable;
        private Integer totalAssignedComplaints;
        private Integer totalResolvedComplaints;

        public Builder id(UUID id) { this.id = id; return this; }
        public Builder userId(UUID userId) { this.userId = userId; return this; }
        public Builder fullName(String fullName) { this.fullName = fullName; return this; }
        public Builder email(String email) { this.email = email; return this; }
        public Builder phoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; return this; }
        public Builder badgeNumber(String badgeNumber) { this.badgeNumber = badgeNumber; return this; }
        public Builder departmentId(Long departmentId) { this.departmentId = departmentId; return this; }
        public Builder wardId(Long wardId) { this.wardId = wardId; return this; }
        public Builder isAvailable(Boolean isAvailable) { this.isAvailable = isAvailable; return this; }
        public Builder totalAssignedComplaints(Integer totalAssignedComplaints) { this.totalAssignedComplaints = totalAssignedComplaints; return this; }
        public Builder totalResolvedComplaints(Integer totalResolvedComplaints) { this.totalResolvedComplaints = totalResolvedComplaints; return this; }

        public OfficerResponse build() {
            return new OfficerResponse(id, userId, fullName, email, phoneNumber, badgeNumber, departmentId, wardId, isAvailable, totalAssignedComplaints, totalResolvedComplaints);
        }
    }
}
