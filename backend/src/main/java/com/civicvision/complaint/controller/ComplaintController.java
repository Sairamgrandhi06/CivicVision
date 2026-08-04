package com.civicvision.complaint.controller;

import com.civicvision.common.dto.ApiResponse;
import com.civicvision.complaint.dto.ComplaintResponse;
import com.civicvision.complaint.dto.CreateComplaintRequest;
import com.civicvision.complaint.dto.UpdateComplaintRequest;
import com.civicvision.complaint.service.ComplaintService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @PostMapping
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<ApiResponse<ComplaintResponse>> createComplaint(
            @Valid @RequestBody CreateComplaintRequest request,
            Authentication authentication
    ) {
        ComplaintResponse response = complaintService.createComplaint(request, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Complaint submitted successfully", response));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<ApiResponse<Page<ComplaintResponse>>> getMyComplaints(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ComplaintResponse> response = complaintService.getMyComplaints(authentication.getName(), pageable);
        return ResponseEntity.ok(ApiResponse.success("My complaints retrieved", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ComplaintResponse>> getComplaintById(@PathVariable String id) {
        ComplaintResponse response = complaintService.getComplaintByIdOrIdentifier(id);
        return ResponseEntity.ok(ApiResponse.success("Complaint details retrieved", response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ComplaintResponse>> updateComplaint(
            @PathVariable UUID id,
            @RequestBody UpdateComplaintRequest request
    ) {
        ComplaintResponse response = complaintService.updateComplaint(id, request);
        return ResponseEntity.ok(ApiResponse.success("Complaint updated successfully", response));
    }

    @PostMapping("/{id}/upvote")
    public ResponseEntity<ApiResponse<ComplaintResponse>> upvoteComplaint(@PathVariable UUID id) {
        ComplaintResponse response = complaintService.upvoteComplaint(id);
        return ResponseEntity.ok(ApiResponse.success("Complaint supported successfully", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteComplaint(@PathVariable UUID id) {
        complaintService.deleteComplaint(id);
        return ResponseEntity.ok(ApiResponse.success("Complaint deleted successfully"));
    }
}
