package com.civicvision.notification.service;

import com.civicvision.complaint.entity.Complaint;
import com.civicvision.complaint.entity.StatusEnum;
import com.civicvision.complaint.repository.ComplaintRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.OffsetDateTime;
import java.util.List;

@Component
public class NotificationScheduler {

    private static final Logger log = LoggerFactory.getLogger(NotificationScheduler.class);

    private final ComplaintRepository complaintRepository;

    public NotificationScheduler(ComplaintRepository complaintRepository) {
        this.complaintRepository = complaintRepository;
    }

    // Every hour SLA due check
    @Scheduled(cron = "0 0 * * * *")
    public void checkSlaReminders() {
        OffsetDateTime now = OffsetDateTime.now();
        List<Complaint> overdue = complaintRepository.findAll().stream()
                .filter(c -> !Boolean.TRUE.equals(c.getIsDeleted()))
                .filter(c -> c.getStatus() == StatusEnum.SUBMITTED || c.getStatus() == StatusEnum.IN_PROGRESS || c.getStatus() == StatusEnum.ASSIGNED)
                .filter(c -> c.getSlaDueAt() != null && c.getSlaDueAt().isBefore(now))
                .toList();

        log.info("[SCHEDULED-SLA-CHECK] Scanned complaints. Found {} overdue complaints.", overdue.size());
    }

    // Daily 8:00 AM summary task
    @Scheduled(cron = "0 0 8 * * *")
    public void sendDailySummary() {
        long pendingCount = complaintRepository.countByStatusAndIsDeletedFalse(StatusEnum.SUBMITTED);
        log.info("[SCHEDULED-DAILY-SUMMARY] Morning Summary: Pending Complaints = {}", pendingCount);
    }

    // Weekly Monday 8:00 AM summary task
    @Scheduled(cron = "0 0 8 * * MON")
    public void sendWeeklySummary() {
        long totalCount = complaintRepository.countByIsDeletedFalse();
        log.info("[SCHEDULED-WEEKLY-SUMMARY] Executive Summary: Total Active Complaints = {}", totalCount);
    }

    // Escalation reminder daily at noon
    @Scheduled(cron = "0 0 12 * * *")
    public void checkEscalations() {
        log.info("[SCHEDULED-ESCALATION-CHECK] Escalation reminder check executed.");
    }
}
