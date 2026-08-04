package com.civicvision.complaint.service.impl;

import com.civicvision.auth.entity.NotificationTypeEnum;
import com.civicvision.auth.entity.User;
import com.civicvision.auth.repository.UserRepository;
import com.civicvision.complaint.dto.ComplaintResponse;
import com.civicvision.complaint.dto.CreateComplaintRequest;
import com.civicvision.complaint.dto.UpdateComplaintRequest;
import com.civicvision.complaint.entity.Complaint;
import com.civicvision.complaint.entity.SeverityEnum;
import com.civicvision.complaint.entity.StatusEnum;
import com.civicvision.complaint.mapper.ComplaintMapper;
import com.civicvision.complaint.repository.ComplaintRepository;
import com.civicvision.complaint.service.ComplaintService;
import com.civicvision.notification.service.NotificationService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.UUID;

@Service
public class ComplaintServiceImpl implements ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final ComplaintMapper complaintMapper;
    private final NotificationService notificationService;

    public ComplaintServiceImpl(ComplaintRepository complaintRepository,
                                UserRepository userRepository,
                                ComplaintMapper complaintMapper,
                                NotificationService notificationService) {
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
        this.complaintMapper = complaintMapper;
        this.notificationService = notificationService;
    }

    @Override
    @Transactional
    public ComplaintResponse createComplaint(CreateComplaintRequest request, String citizenEmail) {
        if (request.getCategory() == null) {
            throw new IllegalArgumentException("Please select a complaint category.");
        }

        User citizen = userRepository.findByEmailAndIsDeletedFalse(citizenEmail)
                .orElseThrow(() -> new RuntimeException("Citizen user not found"));

        String ticketNumber = "TK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        String imgUrl = request.getImageUrl();
        if (imgUrl == null && request.getImageUrlList() != null && !request.getImageUrlList().isEmpty()) {
            imgUrl = String.join(",", request.getImageUrlList());
        }

        Integer estDays = request.getEstimatedResolutionDays() != null ? request.getEstimatedResolutionDays() : 5;

        Complaint complaint = Complaint.builder()
                .ticketNumber(ticketNumber)
                .citizen(citizen)
                .category(request.getCategory())
                .severity(SeverityEnum.MEDIUM)
                .status(StatusEnum.SUBMITTED)
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .addressText(request.getAddressText())
                .imageUrl(imgUrl)
                .isDuplicate(false)
                .slaDueAt(OffsetDateTime.now().plusDays(estDays))
                .isDeleted(false)
                .build();

        complaint.setTitle(request.getTitle() != null ? request.getTitle() : "Civic Complaint");
        complaint.setDescription(request.getDescription());
        complaint.setStreet(request.getStreet());
        complaint.setArea(request.getArea());
        complaint.setCity(request.getCity());
        complaint.setState(request.getState());
        complaint.setPincode(request.getPincode());
        complaint.setEstimatedResolutionDays(estDays);
        complaint.setUpvoteCount(0);

        Complaint saved = complaintRepository.save(complaint);
        notificationService.notifyUser(citizen, saved, NotificationTypeEnum.STATUS_CHANGE,
                "Complaint Created", "Your complaint " + saved.getTicketNumber() + " has been successfully submitted.");

        return complaintMapper.toComplaintResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ComplaintResponse> getMyComplaints(String citizenEmail, Pageable pageable) {
        User citizen = userRepository.findByEmailAndIsDeletedFalse(citizenEmail)
                .orElseThrow(() -> new RuntimeException("Citizen user not found"));

        return complaintRepository.findByCitizenIdAndIsDeletedFalseOrderByCreatedAtDesc(citizen.getId(), pageable)
                .map(complaintMapper::toComplaintResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public ComplaintResponse getComplaintById(UUID id) {
        Complaint complaint = complaintRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found with id: " + id));

        return complaintMapper.toComplaintResponse(complaint);
    }

    @Override
    @Transactional(readOnly = true)
    public ComplaintResponse getComplaintByIdOrIdentifier(String identifier) {
        Complaint complaint = null;
        try {
            UUID id = UUID.fromString(identifier);
            complaint = complaintRepository.findByIdAndIsDeletedFalse(id).orElse(null);
        } catch (Exception ignored) {}

        if (complaint == null) {
            complaint = complaintRepository.findByTicketNumberAndIsDeletedFalse(identifier).orElse(null);
        }

        if (complaint == null) {
            throw new RuntimeException("Complaint not found with identifier: " + identifier);
        }

        return complaintMapper.toComplaintResponse(complaint);
    }

    @Override
    @Transactional
    public ComplaintResponse updateComplaint(UUID id, UpdateComplaintRequest request) {
        Complaint complaint = complaintRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found with id: " + id));

        if (request.getCategory() != null) complaint.setCategory(request.getCategory());
        if (request.getLatitude() != null) complaint.setLatitude(request.getLatitude());
        if (request.getLongitude() != null) complaint.setLongitude(request.getLongitude());
        if (request.getAddressText() != null) complaint.setAddressText(request.getAddressText());
        if (request.getImageUrl() != null) complaint.setImageUrl(request.getImageUrl());

        complaint.setUpdatedAt(OffsetDateTime.now());
        Complaint updated = complaintRepository.save(complaint);
        return complaintMapper.toComplaintResponse(updated);
    }

    @Override
    @Transactional
    public ComplaintResponse upvoteComplaint(UUID id) {
        Complaint complaint = complaintRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found with id: " + id));

        int current = complaint.getUpvoteCount() != null ? complaint.getUpvoteCount() : 0;
        complaint.setUpvoteCount(current + 1);
        complaint.setUpdatedAt(OffsetDateTime.now());
        Complaint updated = complaintRepository.save(complaint);
        return complaintMapper.toComplaintResponse(updated);
    }

    @Override
    @Transactional
    public void deleteComplaint(UUID id) {
        Complaint complaint = complaintRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found with id: " + id));

        complaint.setIsDeleted(true);
        complaint.setUpdatedAt(OffsetDateTime.now());
        complaintRepository.save(complaint);
    }
}
