package com.civicvision.admin.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public class AuditLogResponse {
    private UUID id;
    private String userEmail;
    private String action;
    private String module;
    private String details;
    private String ipAddress;
    private OffsetDateTime createdAt;

    public AuditLogResponse() {}

    public AuditLogResponse(UUID id, String userEmail, String action, String module, String details, String ipAddress, OffsetDateTime createdAt) {
        this.id = id;
        this.userEmail = userEmail;
        this.action = action;
        this.module = module;
        this.details = details;
        this.ipAddress = ipAddress;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }

    public String getModule() { return module; }
    public void setModule(String module) { this.module = module; }

    public String getDetails() { return details; }
    public void setDetails(String details) { this.details = details; }

    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
}
