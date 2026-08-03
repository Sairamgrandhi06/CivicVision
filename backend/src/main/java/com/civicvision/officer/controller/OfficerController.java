package com.civicvision.officer.controller;

import com.civicvision.common.dto.ApiResponse;
import com.civicvision.complaint.dto.ComplaintResponse;
import com.civicvision.officer.dto.CompleteComplaintRequest;
import com.civicvision.officer.dto.OfficerDashboardResponse;
import com.civicvision.officer.dto.OfficerResponse;
import com.civicvision.officer.service.OfficerService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/officers")
public class OfficerController {

    private final OfficerService officerService;

    public OfficerController(OfficerService officerService) {
        this.officerService = officerService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('FIELD_OFFICER')")
    public ResponseEntity<ApiResponse<OfficerResponse>> getOfficerProfile(Authentication authentication) {
        OfficerResponse response = officerService.getOfficerProfile(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Officer profile retrieved", response));
    }

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('FIELD_OFFICER')")
    public ResponseEntity<ApiResponse<OfficerDashboardResponse>> getDashboard(Authentication authentication) {
        OfficerDashboardResponse response = officerService.getDashboardData(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Officer dashboard data retrieved", response));
    }

    @GetMapping("/assignments")
    @PreAuthorize("hasRole('FIELD_OFFICER')")
    public ResponseEntity<ApiResponse<List<ComplaintResponse>>> getAssignments(Authentication authentication) {
        List<ComplaintResponse> response = officerService.getAssignedComplaints(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Assigned complaints retrieved", response));
    }

    @PutMapping("/accept/{complaintId}")
    @PreAuthorize("hasRole('FIELD_OFFICER')")
    public ResponseEntity<ApiResponse<ComplaintResponse>> acceptComplaint(@PathVariable UUID complaintId, Authentication authentication) {
        ComplaintResponse response = officerService.acceptComplaint(complaintId, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Complaint accepted", response));
    }

    @PutMapping("/reject/{complaintId}")
    @PreAuthorize("hasRole('FIELD_OFFICER')")
    public ResponseEntity<ApiResponse<ComplaintResponse>> rejectComplaint(@PathVariable UUID complaintId, Authentication authentication) {
        ComplaintResponse response = officerService.rejectComplaint(complaintId, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Complaint rejected", response));
    }

    @RequestMapping(value = {"/start/{complaintId}", "/start-work/{complaintId}"}, method = RequestMethod.PUT)
    @PreAuthorize("hasRole('FIELD_OFFICER')")
    public ResponseEntity<ApiResponse<ComplaintResponse>> startWork(@PathVariable UUID complaintId, Authentication authentication) {
        ComplaintResponse response = officerService.startWork(complaintId, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Work started on complaint", response));
    }

    @RequestMapping(value = {"/pause/{complaintId}", "/pause-work/{complaintId}"}, method = RequestMethod.PUT)
    @PreAuthorize("hasRole('FIELD_OFFICER')")
    public ResponseEntity<ApiResponse<ComplaintResponse>> pauseWork(@PathVariable UUID complaintId, Authentication authentication) {
        ComplaintResponse response = officerService.pauseWork(complaintId, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Work paused on complaint", response));
    }

    @RequestMapping(value = {"/resume/{complaintId}", "/resume-work/{complaintId}"}, method = RequestMethod.PUT)
    @PreAuthorize("hasRole('FIELD_OFFICER')")
    public ResponseEntity<ApiResponse<ComplaintResponse>> resumeWork(@PathVariable UUID complaintId, Authentication authentication) {
        ComplaintResponse response = officerService.resumeWork(complaintId, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Work resumed on complaint", response));
    }

    @RequestMapping(value = {"/complete/{complaintId}", "/complete-work/{complaintId}"}, method = RequestMethod.PUT)
    @PreAuthorize("hasRole('FIELD_OFFICER')")
    public ResponseEntity<ApiResponse<ComplaintResponse>> completeWork(
            @PathVariable UUID complaintId,
            @RequestBody(required = false) CompleteComplaintRequest request,
            Authentication authentication
    ) {
        ComplaintResponse response = officerService.completeWork(complaintId, request, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Work completed and complaint resolved", response));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPERVISOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<OfficerResponse>> getOfficerById(@PathVariable UUID id) {
        OfficerResponse response = officerService.getOfficerById(id);
        return ResponseEntity.ok(ApiResponse.success("Officer details retrieved", response));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPERVISOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<OfficerResponse>>> getAllOfficers() {
        List<OfficerResponse> response = officerService.getAllOfficers();
        return ResponseEntity.ok(ApiResponse.success("All officers retrieved", response));
    }
}
