package com.civicvision.notification.entity;

import com.civicvision.auth.entity.NotificationTypeEnum;
import com.civicvision.auth.entity.User;
import com.civicvision.complaint.entity.Complaint;
import jakarta.persistence.*;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "notifications")
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "complaint_id")
    private Complaint complaint;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recipient_user_id", nullable = false)
    private User recipient;

    @Enumerated(EnumType.STRING)
    @Column(name = "notification_type", nullable = false)
    private NotificationTypeEnum notificationType;

    @Column(name = "priority", nullable = false, length = 20)
    private String priority = "NORMAL";

    @Column(name = "delivery_status", nullable = false, length = 20)
    private String deliveryStatus = "PENDING";

    @Column(name = "title", length = 255)
    private String title;

    @Column(name = "message_body", nullable = false, columnDefinition = "TEXT")
    private String messageBody;

    @Column(name = "is_sent", nullable = false)
    private Boolean isSent = false;

    @Column(name = "is_read", nullable = false)
    private Boolean isRead = false;

    @Column(name = "sent_at")
    private OffsetDateTime sentAt;

    @Column(name = "read_at")
    private OffsetDateTime readAt;

    @Column(name = "is_deleted", nullable = false)
    private Boolean isDeleted = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    public Notification() {}

    public Notification(UUID id, Complaint complaint, User recipient, NotificationTypeEnum notificationType, String priority, String deliveryStatus, String title, String messageBody, Boolean isSent, Boolean isRead, OffsetDateTime sentAt, OffsetDateTime readAt, Boolean isDeleted, OffsetDateTime createdAt) {
        this.id = id;
        this.complaint = complaint;
        this.recipient = recipient;
        this.notificationType = notificationType;
        this.priority = priority != null ? priority : "NORMAL";
        this.deliveryStatus = deliveryStatus != null ? deliveryStatus : "PENDING";
        this.title = title;
        this.messageBody = messageBody;
        this.isSent = isSent != null ? isSent : false;
        this.isRead = isRead != null ? isRead : false;
        this.sentAt = sentAt;
        this.readAt = readAt;
        this.isDeleted = isDeleted != null ? isDeleted : false;
        this.createdAt = createdAt != null ? createdAt : OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public Complaint getComplaint() { return complaint; }
    public void setComplaint(Complaint complaint) { this.complaint = complaint; }
    public User getRecipient() { return recipient; }
    public void setRecipient(User recipient) { this.recipient = recipient; }
    public NotificationTypeEnum getNotificationType() { return notificationType; }
    public void setNotificationType(NotificationTypeEnum notificationType) { this.notificationType = notificationType; }
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public String getDeliveryStatus() { return deliveryStatus; }
    public void setDeliveryStatus(String deliveryStatus) { this.deliveryStatus = deliveryStatus; }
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
    public Boolean getIsDeleted() { return isDeleted; }
    public void setIsDeleted(Boolean isDeleted) { this.isDeleted = isDeleted; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private UUID id;
        private Complaint complaint;
        private User recipient;
        private NotificationTypeEnum notificationType;
        private String priority = "NORMAL";
        private String deliveryStatus = "PENDING";
        private String title;
        private String messageBody;
        private Boolean isSent = false;
        private Boolean isRead = false;
        private OffsetDateTime sentAt;
        private OffsetDateTime readAt;
        private Boolean isDeleted = false;
        private OffsetDateTime createdAt = OffsetDateTime.now();

        public Builder id(UUID id) { this.id = id; return this; }
        public Builder complaint(Complaint complaint) { this.complaint = complaint; return this; }
        public Builder recipient(User recipient) { this.recipient = recipient; return this; }
        public Builder notificationType(NotificationTypeEnum notificationType) { this.notificationType = notificationType; return this; }
        public Builder priority(String priority) { this.priority = priority; return this; }
        public Builder deliveryStatus(String deliveryStatus) { this.deliveryStatus = deliveryStatus; return this; }
        public Builder title(String title) { this.title = title; return this; }
        public Builder messageBody(String messageBody) { this.messageBody = messageBody; return this; }
        public Builder isSent(Boolean isSent) { this.isSent = isSent; return this; }
        public Builder isRead(Boolean isRead) { this.isRead = isRead; return this; }
        public Builder sentAt(OffsetDateTime sentAt) { this.sentAt = sentAt; return this; }
        public Builder readAt(OffsetDateTime readAt) { this.readAt = readAt; return this; }
        public Builder isDeleted(Boolean isDeleted) { this.isDeleted = isDeleted; return this; }
        public Builder createdAt(OffsetDateTime createdAt) { this.createdAt = createdAt; return this; }

        public Notification build() {
            return new Notification(id, complaint, recipient, notificationType, priority, deliveryStatus, title, messageBody, isSent, isRead, sentAt, readAt, isDeleted, createdAt);
        }
    }
}
