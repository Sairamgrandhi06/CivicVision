package com.civicvision.admin.dto;

import java.util.List;
import java.util.UUID;

public class BulkActionRequest {
    private List<UUID> complaintIds;
    private UUID officerId;
    private String reason;

    public BulkActionRequest() {}

    public List<UUID> getComplaintIds() { return complaintIds; }
    public void setComplaintIds(List<UUID> complaintIds) { this.complaintIds = complaintIds; }

    public UUID getOfficerId() { return officerId; }
    public void setOfficerId(UUID officerId) { this.officerId = officerId; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
