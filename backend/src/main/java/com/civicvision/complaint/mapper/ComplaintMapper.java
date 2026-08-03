package com.civicvision.complaint.mapper;

import com.civicvision.complaint.dto.ComplaintResponse;
import com.civicvision.complaint.entity.Complaint;
import org.springframework.stereotype.Component;

@Component
public class ComplaintMapper {
    public ComplaintResponse toComplaintResponse(Complaint complaint) {
        if (complaint == null) return null;
        ComplaintResponse dto = ComplaintResponse.builder()
                .id(complaint.getId())
                .ticketNumber(complaint.getTicketNumber())
                .citizenId(complaint.getCitizen() != null ? complaint.getCitizen().getId() : null)
                .citizenName(complaint.getCitizen() != null ? complaint.getCitizen().getFullName() : null)
                .category(complaint.getCategory())
                .severity(complaint.getSeverity())
                .status(complaint.getStatus())
                .latitude(complaint.getLatitude())
                .longitude(complaint.getLongitude())
                .addressText(complaint.getAddressText())
                .imageUrl(complaint.getImageUrl())
                .departmentId(complaint.getDepartmentId())
                .wardId(complaint.getWardId())
                .assignedOfficerId(complaint.getAssignedOfficerId())
                .accepted(complaint.getAccepted())
                .resolutionNotes(complaint.getResolutionNotes())
                .resolutionImageUrl(complaint.getResolutionImageUrl())
                .officerRemarks(complaint.getOfficerRemarks())
                .isDuplicate(complaint.getIsDuplicate())
                .slaDueAt(complaint.getSlaDueAt())
                .resolvedAt(complaint.getResolvedAt())
                .createdAt(complaint.getCreatedAt())
                .updatedAt(complaint.getUpdatedAt())
                .build();
        dto.setTitle(complaint.getTitle());
        dto.setDescription(complaint.getDescription());
        dto.setUpvoteCount(complaint.getUpvoteCount());
        dto.setStreet(complaint.getStreet());
        dto.setArea(complaint.getArea());
        dto.setCity(complaint.getCity());
        dto.setState(complaint.getState());
        dto.setPincode(complaint.getPincode());
        dto.setEstimatedResolutionDays(complaint.getEstimatedResolutionDays());
        return dto;
    }
}
