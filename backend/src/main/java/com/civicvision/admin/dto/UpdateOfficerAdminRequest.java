package com.civicvision.admin.dto;

public class UpdateOfficerAdminRequest {
    private String fullName;
    private String phoneNumber;
    private String badgeNumber;
    private Long departmentId;
    private Long wardId;
    private Boolean active;

    public UpdateOfficerAdminRequest() {}

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public String getBadgeNumber() { return badgeNumber; }
    public void setBadgeNumber(String badgeNumber) { this.badgeNumber = badgeNumber; }

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public Long getWardId() { return wardId; }
    public void setWardId(Long wardId) { this.wardId = wardId; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
}
