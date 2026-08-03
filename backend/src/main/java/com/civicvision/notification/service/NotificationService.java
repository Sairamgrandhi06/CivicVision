package com.civicvision.notification.service;

import com.civicvision.auth.entity.NotificationTypeEnum;
import com.civicvision.auth.entity.User;
import com.civicvision.complaint.entity.Complaint;
import com.civicvision.notification.dto.NotificationResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface NotificationService {
    Page<NotificationResponse> getUserNotifications(String userEmail, Pageable pageable);
    List<NotificationResponse> getUnreadNotifications(String userEmail);
    void markAsRead(UUID notificationId, String userEmail);
    void markAllAsRead(String userEmail);
    void deleteNotification(UUID notificationId, String userEmail);
    NotificationResponse sendTestNotification(String userEmail);

    void notifyUser(User recipient, Complaint complaint, NotificationTypeEnum type, String title, String body);
}
