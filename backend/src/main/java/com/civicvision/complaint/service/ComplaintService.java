package com.civicvision.complaint.service;

import com.civicvision.complaint.dto.ComplaintResponse;
import com.civicvision.complaint.dto.CreateComplaintRequest;
import com.civicvision.complaint.dto.UpdateComplaintRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface ComplaintService {
    ComplaintResponse createComplaint(CreateComplaintRequest request, String citizenEmail);
    Page<ComplaintResponse> getMyComplaints(String citizenEmail, Pageable pageable);
    ComplaintResponse getComplaintById(UUID id);
    ComplaintResponse getComplaintByIdOrIdentifier(String identifier);
    ComplaintResponse updateComplaint(UUID id, UpdateComplaintRequest request);
    ComplaintResponse upvoteComplaint(UUID id);
    void deleteComplaint(UUID id);
}
