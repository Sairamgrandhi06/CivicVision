package com.civicvision.notification.service.impl;

import com.civicvision.auth.entity.NotificationTypeEnum;
import com.civicvision.auth.entity.User;
import com.civicvision.auth.repository.UserRepository;
import com.civicvision.complaint.entity.Complaint;
import com.civicvision.notification.dto.NotificationResponse;
import com.civicvision.notification.entity.Notification;
import com.civicvision.notification.repository.NotificationRepository;
import com.civicvision.notification.service.NotificationDispatcherService;
import com.civicvision.notification.service.NotificationService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final NotificationDispatcherService dispatcherService;

    public NotificationServiceImpl(NotificationRepository notificationRepository,
                                   UserRepository userRepository,
                                   NotificationDispatcherService dispatcherService) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.dispatcherService = dispatcherService;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<NotificationResponse> getUserNotifications(String userEmail, Pageable pageable) {
        User user = userRepository.findByEmailAndIsDeletedFalse(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(user.getId(), pageable)
                .map(this::mapToResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public List<NotificationResponse> getUnreadNotifications(String userEmail) {
        User user = userRepository.findByEmailAndIsDeletedFalse(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return notificationRepository.findByRecipientIdAndIsReadFalseOrderByCreatedAtDesc(user.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void markAsRead(UUID notificationId, String userEmail) {
        User user = userRepository.findByEmailAndIsDeletedFalse(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Notification notification = notificationRepository.findByIdAndRecipientId(notificationId, user.getId())
                .orElseThrow(() -> new RuntimeException("Notification not found"));

        notification.setIsRead(true);
        notification.setReadAt(OffsetDateTime.now());
        notificationRepository.save(notification);
    }

    @Override
    @Transactional
    public void markAllAsRead(String userEmail) {
        User user = userRepository.findByEmailAndIsDeletedFalse(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        notificationRepository.markAllAsReadForUser(user.getId(), OffsetDateTime.now());
    }

    @Override
    @Transactional
    public void deleteNotification(UUID notificationId, String userEmail) {
        User user = userRepository.findByEmailAndIsDeletedFalse(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Notification notification = notificationRepository.findByIdAndRecipientId(notificationId, user.getId())
                .orElseThrow(() -> new RuntimeException("Notification not found"));

        notification.setIsDeleted(true);
        notificationRepository.save(notification);
    }

    @Override
    @Transactional
    public NotificationResponse sendTestNotification(String userEmail) {
        User recipient = userRepository.findByEmailAndIsDeletedFalse(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Notification notification = Notification.builder()
                .recipient(recipient)
                .notificationType(NotificationTypeEnum.SYSTEM_ALERT)
                .title("Test System Alert")
                .messageBody("This is a live test notification delivered to " + recipient.getEmail())
                .priority("HIGH")
                .deliveryStatus("DELIVERED")
                .isSent(true)
                .isRead(false)
                .sentAt(OffsetDateTime.now())
                .createdAt(OffsetDateTime.now())
                .build();

        Notification saved = notificationRepository.save(notification);
        NotificationResponse response = mapToResponse(saved);
        dispatcherService.dispatch(recipient, response);
        return response;
    }

    @Override
    @Transactional
    public void notifyUser(User recipient, Complaint complaint, NotificationTypeEnum type, String title, String body) {
        if (recipient == null) return;

        Notification notification = Notification.builder()
                .recipient(recipient)
                .complaint(complaint)
                .notificationType(type)
                .title(title)
                .messageBody(body)
                .priority("NORMAL")
                .deliveryStatus("DELIVERED")
                .isSent(true)
                .isRead(false)
                .sentAt(OffsetDateTime.now())
                .createdAt(OffsetDateTime.now())
                .build();

        Notification saved = notificationRepository.save(notification);
        NotificationResponse response = mapToResponse(saved);
        dispatcherService.dispatch(recipient, response);
    }

    private NotificationResponse mapToResponse(Notification notification) {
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
