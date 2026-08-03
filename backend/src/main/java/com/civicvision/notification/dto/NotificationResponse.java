package com.civicvision.notification.dto;

import com.civicvision.auth.entity.NotificationTypeEnum;

import java.time.OffsetDateTime;
import java.util.UUID;

public class NotificationResponse {
    private UUID id;
    private UUID complaintId;
    private UUID recipientUserId;
    private NotificationTypeEnum notificationType;
    private String title;
    private String messageBody;
    private Boolean isSent;
    private Boolean isRead;
    private OffsetDateTime sentAt;
    private OffsetDateTime readAt;
    private OffsetDateTime createdAt;

    public NotificationResponse() {}

    public NotificationResponse(UUID id, UUID complaintId, UUID recipientUserId, NotificationTypeEnum notificationType, String title, String messageBody, Boolean isSent, Boolean isRead, OffsetDateTime sentAt, OffsetDateTime readAt, OffsetDateTime createdAt) {
        this.id = id;
        this.complaintId = complaintId;
        this.recipientUserId = recipientUserId;
        this.notificationType = notificationType;
        this.title = title;
        this.messageBody = messageBody;
        this.isSent = isSent;
        this.isRead = isRead;
        this.sentAt = sentAt;
        this.readAt = readAt;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getComplaintId() { return complaintId; }
    public void setComplaintId(UUID complaintId) { this.complaintId = complaintId; }
    public UUID getRecipientUserId() { return recipientUserId; }
    public void setRecipientUserId(UUID recipientUserId) { this.recipientUserId = recipientUserId; }
    public NotificationTypeEnum getNotificationType() { return notificationType; }
    public void setNotificationType(NotificationTypeEnum notificationType) { this.notificationType = notificationType; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getMessageBody() { return messageBody; }
    public void setMessageBody(String messageBody) { this.messageBody = messageBody; }
    public Boolean getIsSent() { return isSent; }
    public void setIsSent(Boolean isSent) { this.isSent = isSent; }
    public Boolean getIsRead() { return isRead; }
    public void setIsRead(Boolean isRead) { this.isRead = isRead; }
    public OffsetDateTime getSentAt() { return sentAt; }
    public void setSentAt(OffsetDateTime sentAt) { this.sentAt = sentAt; }
    public OffsetDateTime getReadAt() { return readAt; }
    public void setReadAt(OffsetDateTime readAt) { this.readAt = readAt; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private UUID id;
        private UUID complaintId;
        private UUID recipientUserId;
        private NotificationTypeEnum notificationType;
        private String title;
        private String messageBody;
        private Boolean isSent;
        private Boolean isRead;
        private OffsetDateTime sentAt;
        private OffsetDateTime readAt;
        private OffsetDateTime createdAt;

        public Builder id(UUID id) { this.id = id; return this; }
        public Builder complaintId(UUID complaintId) { this.complaintId = complaintId; return this; }
        public Builder recipientUserId(UUID recipientUserId) { this.recipientUserId = recipientUserId; return this; }
        public Builder notificationType(NotificationTypeEnum notificationType) { this.notificationType = notificationType; return this; }
        public Builder title(String title) { this.title = title; return this; }
        public Builder messageBody(String messageBody) { this.messageBody = messageBody; return this; }
        public Builder isSent(Boolean isSent) { this.isSent = isSent; return this; }
        public Builder isRead(Boolean isRead) { this.isRead = isRead; return this; }
        public Builder sentAt(OffsetDateTime sentAt) { this.sentAt = sentAt; return this; }
        public Builder readAt(OffsetDateTime readAt) { this.readAt = readAt; return this; }
        public Builder createdAt(OffsetDateTime createdAt) { this.createdAt = createdAt; return this; }

        public NotificationResponse build() {
            return new NotificationResponse(id, complaintId, recipientUserId, notificationType, title, messageBody, isSent, isRead, sentAt, readAt, createdAt);
        }
    }
}
