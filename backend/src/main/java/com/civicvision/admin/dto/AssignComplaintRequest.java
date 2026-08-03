package com.civicvision.admin.dto;

import java.util.UUID;

public class AssignComplaintRequest {
    private UUID complaintId;
    private UUID officerId;

    public AssignComplaintRequest() {}

    public UUID getComplaintId() { return complaintId; }
    public void setComplaintId(UUID complaintId) { this.complaintId = complaintId; }

    public UUID getOfficerId() { return officerId; }
    public void setOfficerId(UUID officerId) { this.officerId = officerId; }
}
