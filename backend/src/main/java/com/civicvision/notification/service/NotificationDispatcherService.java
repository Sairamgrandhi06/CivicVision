package com.civicvision.notification.service;

import com.civicvision.auth.entity.User;
import com.civicvision.notification.dto.NotificationResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@SuppressWarnings("null")
public class NotificationDispatcherService {

    private static final Logger log = LoggerFactory.getLogger(NotificationDispatcherService.class);

    private final SimpMessagingTemplate messagingTemplate;

    public NotificationDispatcherService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void dispatch(User recipient, NotificationResponse notificationResponse) {
        // 1. WebSocket Live Delivery
        try {
            if (recipient != null && recipient.getEmail() != null) {
                messagingTemplate.convertAndSendToUser(
                        recipient.getEmail(),
                        "/queue/notifications",
                        notificationResponse
                );
                messagingTemplate.convertAndSend(
                        "/topic/notifications",
                        notificationResponse
                );
                log.info("[WEBSOCKET] Sent live notification to {}", recipient.getEmail());
            }
        } catch (Exception e) {
            log.warn("[WEBSOCKET-FALLBACK] Failed to broadcast via STOMP: {}", e.getMessage());
        }

        // 2. Email Fallback Log
        if (recipient != null && recipient.getEmail() != null) {
            log.info("[EMAIL-SERVICE-DEV-FALLBACK] To: {} | Subject: {} | Body: {}",
                    recipient.getEmail(), notificationResponse.getTitle(), notificationResponse.getMessageBody());
        }

        // 3. Push Notification (Firebase) Fallback Log
        if (recipient != null && recipient.getEmail() != null) {
            log.info("[PUSH-FIREBASE-DEV-FALLBACK] Device Token Target: {} | Title: {} | Body: {}",
                    recipient.getEmail(), notificationResponse.getTitle(), notificationResponse.getMessageBody());
        }
    }
}
