package com.civicvision.officer.service.impl;

import com.civicvision.auth.entity.NotificationTypeEnum;
import com.civicvision.auth.entity.User;
import com.civicvision.auth.repository.UserRepository;
import com.civicvision.complaint.dto.ComplaintResponse;
import com.civicvision.complaint.entity.Complaint;
import com.civicvision.complaint.entity.StatusEnum;
import com.civicvision.complaint.mapper.ComplaintMapper;
import com.civicvision.complaint.repository.ComplaintRepository;
import com.civicvision.notification.service.NotificationService;
import com.civicvision.officer.dto.CompleteComplaintRequest;
import com.civicvision.officer.dto.OfficerDashboardResponse;
import com.civicvision.officer.dto.OfficerResponse;
import com.civicvision.officer.entity.Officer;
import com.civicvision.officer.repository.OfficerRepository;
import com.civicvision.officer.service.OfficerService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class OfficerServiceImpl implements OfficerService {

    private final OfficerRepository officerRepository;
    private final UserRepository userRepository;
    private final ComplaintRepository complaintRepository;
    private final ComplaintMapper complaintMapper;
    private final NotificationService notificationService;

    public OfficerServiceImpl(OfficerRepository officerRepository, UserRepository userRepository,
                              ComplaintRepository complaintRepository, ComplaintMapper complaintMapper,
                              NotificationService notificationService) {
        this.officerRepository = officerRepository;
        this.userRepository = userRepository;
        this.complaintRepository = complaintRepository;
        this.complaintMapper = complaintMapper;
        this.notificationService = notificationService;
    }

    @Override
    @Transactional(readOnly = true)
    public OfficerResponse getOfficerProfile(String userEmail) {
        User user = userRepository.findByEmailAndIsDeletedFalse(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found: " + userEmail));

        Officer officer = officerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Officer profile not found for user: " + userEmail));

        return mapToResponse(officer);
    }

    @Override
    @Transactional(readOnly = true)
    public OfficerResponse getOfficerById(UUID id) {
        UUID validId = java.util.Objects.requireNonNull(id, "Officer ID must not be null");
        Officer officer = officerRepository.findById(validId)
                .orElseThrow(() -> new RuntimeException("Officer not found with id: " + id));
        return mapToResponse(officer);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OfficerResponse> getAllOfficers() {
        return officerRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public OfficerDashboardResponse getDashboardData(String userEmail) {
        Officer officer = getOfficerEntity(userEmail);

        long totalAssigned = complaintRepository.countByAssignedOfficerIdAndIsDeletedFalse(officer.getId());
        long pending = complaintRepository.countByAssignedOfficerIdAndStatusAndIsDeletedFalse(officer.getId(), StatusEnum.SUBMITTED)
                     + complaintRepository.countByAssignedOfficerIdAndStatusAndIsDeletedFalse(officer.getId(), StatusEnum.ASSIGNED);
        long inProgress = complaintRepository.countByAssignedOfficerIdAndStatusAndIsDeletedFalse(officer.getId(), StatusEnum.IN_PROGRESS);
        long completed = complaintRepository.countByAssignedOfficerIdAndStatusAndIsDeletedFalse(officer.getId(), StatusEnum.RESOLVED);
        long todayTasks = complaintRepository.countByAssignedOfficerIdAndIsDeletedFalse(officer.getId());

        List<ComplaintResponse> assignments = complaintRepository.findByAssignedOfficerIdAndIsDeletedFalseOrderByCreatedAtDesc(officer.getId())
                .stream()
                .map(complaintMapper::toComplaintResponse)
                .collect(Collectors.toList());

        return new OfficerDashboardResponse(totalAssigned, pending, inProgress, completed, todayTasks, assignments);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ComplaintResponse> getAssignedComplaints(String userEmail) {
        Officer officer = getOfficerEntity(userEmail);
        return complaintRepository.findByAssignedOfficerIdAndIsDeletedFalseOrderByCreatedAtDesc(officer.getId())
                .stream()
                .map(complaintMapper::toComplaintResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ComplaintResponse acceptComplaint(UUID complaintId, String userEmail) {
        Officer officer = getOfficerEntity(userEmail);
        Complaint complaint = getComplaintForOfficer(complaintId, officer);

        complaint.setAccepted(true);
        complaint.setUpdatedAt(OffsetDateTime.now());
        Complaint updated = complaintRepository.save(complaint);
        notificationService.notifyUser(updated.getCitizen(), updated, NotificationTypeEnum.OFFICER_ASSIGNED,
                "Work Accepted", "Field officer has accepted your complaint ticket " + updated.getTicketNumber());

        return complaintMapper.toComplaintResponse(updated);
    }

    @Override
    @Transactional
    public ComplaintResponse rejectComplaint(UUID complaintId, String userEmail) {
        Officer officer = getOfficerEntity(userEmail);
        Complaint complaint = getComplaintForOfficer(complaintId, officer);

        complaint.setAccepted(false);
        complaint.setAssignedOfficerId(null);
        complaint.setUpdatedAt(OffsetDateTime.now());
        Complaint updated = complaintRepository.save(complaint);

        return complaintMapper.toComplaintResponse(updated);
    }

    @Override
    @Transactional
    public ComplaintResponse startWork(UUID complaintId, String userEmail) {
        Officer officer = getOfficerEntity(userEmail);
        Complaint complaint = getComplaintForOfficer(complaintId, officer);

        if (complaint.getStatus() == StatusEnum.RESOLVED || complaint.getStatus() == StatusEnum.CLOSED) {
            throw new IllegalStateException("Cannot start work on an already completed complaint");
        }

        complaint.setStatus(StatusEnum.IN_PROGRESS);
        complaint.setAccepted(true);
        complaint.setUpdatedAt(OffsetDateTime.now());

        Complaint updated = complaintRepository.save(complaint);
        notificationService.notifyUser(updated.getCitizen(), updated, NotificationTypeEnum.STATUS_CHANGE,
                "Work Started", "Officer started working on your complaint " + updated.getTicketNumber());
        return complaintMapper.toComplaintResponse(updated);
    }

    @Override
    @Transactional
    public ComplaintResponse pauseWork(UUID complaintId, String userEmail) {
        Officer officer = getOfficerEntity(userEmail);
        Complaint complaint = getComplaintForOfficer(complaintId, officer);

        if (complaint.getStatus() != StatusEnum.IN_PROGRESS) {
            throw new IllegalStateException("Cannot pause work unless status is IN_PROGRESS");
        }

        complaint.setStatus(StatusEnum.WORK_PAUSED);
        complaint.setUpdatedAt(OffsetDateTime.now());

        Complaint updated = complaintRepository.save(complaint);
        notificationService.notifyUser(updated.getCitizen(), updated, NotificationTypeEnum.STATUS_CHANGE,
                "Work Paused", "Work on complaint " + updated.getTicketNumber() + " has been temporarily paused.");
        return complaintMapper.toComplaintResponse(updated);
    }

    @Override
    @Transactional
    public ComplaintResponse resumeWork(UUID complaintId, String userEmail) {
        Officer officer = getOfficerEntity(userEmail);
        Complaint complaint = getComplaintForOfficer(complaintId, officer);

        if (complaint.getStatus() != StatusEnum.WORK_PAUSED) {
            throw new IllegalStateException("Cannot resume work unless status is WORK_PAUSED");
        }

        complaint.setStatus(StatusEnum.IN_PROGRESS);
        complaint.setUpdatedAt(OffsetDateTime.now());

        Complaint updated = complaintRepository.save(complaint);
        notificationService.notifyUser(updated.getCitizen(), updated, NotificationTypeEnum.STATUS_CHANGE,
                "Work Resumed", "Work on complaint " + updated.getTicketNumber() + " has resumed.");
        return complaintMapper.toComplaintResponse(updated);
    }

    @Override
    @Transactional
    public ComplaintResponse completeWork(UUID complaintId, CompleteComplaintRequest request, String userEmail) {
        Officer officer = getOfficerEntity(userEmail);
        Complaint complaint = getComplaintForOfficer(complaintId, officer);

        complaint.setStatus(StatusEnum.RESOLVED);
        complaint.setResolvedAt(OffsetDateTime.now());
        if (request != null) {
            if (request.getResolutionNotes() != null) complaint.setResolutionNotes(request.getResolutionNotes());
            if (request.getResolutionImageUrl() != null) complaint.setResolutionImageUrl(request.getResolutionImageUrl());
            if (request.getOfficerRemarks() != null) complaint.setOfficerRemarks(request.getOfficerRemarks());
        }
        complaint.setUpdatedAt(OffsetDateTime.now());

        Complaint updated = complaintRepository.save(complaint);
        notificationService.notifyUser(updated.getCitizen(), updated, NotificationTypeEnum.STATUS_CHANGE,
                "Complaint Resolved", "Your complaint " + updated.getTicketNumber() + " has been resolved!");
        return complaintMapper.toComplaintResponse(updated);
    }

    private Officer getOfficerEntity(String userEmail) {
        User user = userRepository.findByEmailAndIsDeletedFalse(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found: " + userEmail));

        return officerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Officer profile not found for user: " + userEmail));
    }

    private Complaint getComplaintForOfficer(UUID complaintId, Officer officer) {
        Complaint complaint = complaintRepository.findByIdAndIsDeletedFalse(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found: " + complaintId));

        if (complaint.getAssignedOfficerId() == null) {
            complaint.setAssignedOfficerId(officer.getId());
        } else if (!complaint.getAssignedOfficerId().equals(officer.getId())) {
            throw new IllegalStateException("Complaint is assigned to a different officer");
        }

        return complaint;
    }

    private OfficerResponse mapToResponse(Officer officer) {
        long assignedCount = complaintRepository.countByAssignedOfficerIdAndIsDeletedFalse(officer.getId());
        long resolvedCount = complaintRepository.countByAssignedOfficerIdAndStatusAndIsDeletedFalse(officer.getId(), StatusEnum.RESOLVED);

        return OfficerResponse.builder()
                .id(officer.getId())
                .userId(officer.getUser().getId())
                .fullName(officer.getUser().getFullName())
                .email(officer.getUser().getEmail())
                .phoneNumber(officer.getUser().getPhoneNumber())
                .badgeNumber(officer.getBadgeNumber())
                .departmentId(officer.getDepartmentId())
                .wardId(officer.getWardId())
                .isAvailable(officer.getIsAvailable())
                .totalAssignedComplaints((int) assignedCount)
                .totalResolvedComplaints((int) resolvedCount)
                .build();
    }
}
