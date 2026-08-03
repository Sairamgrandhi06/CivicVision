package com.civicvision.notification.mapper;

import com.civicvision.notification.dto.NotificationResponse;
import com.civicvision.notification.entity.Notification;
import org.springframework.stereotype.Component;

@Component
public class NotificationMapper {

    public NotificationResponse toNotificationResponse(Notification notification) {
        if (notification == null) return null;
        return NotificationResponse.builder()
                .id(notification.getId())
                .complaintId(notification.getComplaint() != null ? notification.getComplaint().getId() : null)
                .recipientUserId(notification.getRecipient() != null ? notification.getRecipient().getId() : null)
                .notificationType(notification.getNotificationType())
                .title(notification.getTitle())
                .messageBody(notification.getMessageBody())
                .isSent(notification.getIsSent())
                .isRead(notification.getIsRead())
                .sentAt(notification.getSentAt())
                .readAt(notification.getReadAt())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}
