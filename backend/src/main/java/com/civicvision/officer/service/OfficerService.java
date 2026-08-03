package com.civicvision.officer.service;

import com.civicvision.complaint.dto.ComplaintResponse;
import com.civicvision.officer.dto.CompleteComplaintRequest;
import com.civicvision.officer.dto.OfficerDashboardResponse;
import com.civicvision.officer.dto.OfficerResponse;

import java.util.List;
import java.util.UUID;

public interface OfficerService {
    OfficerResponse getOfficerProfile(String userEmail);
    OfficerResponse getOfficerById(UUID id);
    List<OfficerResponse> getAllOfficers();
    OfficerDashboardResponse getDashboardData(String userEmail);
    List<ComplaintResponse> getAssignedComplaints(String userEmail);
    ComplaintResponse acceptComplaint(UUID complaintId, String userEmail);
    ComplaintResponse rejectComplaint(UUID complaintId, String userEmail);
    ComplaintResponse startWork(UUID complaintId, String userEmail);
    ComplaintResponse pauseWork(UUID complaintId, String userEmail);
    ComplaintResponse resumeWork(UUID complaintId, String userEmail);
    ComplaintResponse completeWork(UUID complaintId, CompleteComplaintRequest request, String userEmail);
}
