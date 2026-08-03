package com.civicvision.admin.controller;

import com.civicvision.admin.dto.*;
import com.civicvision.admin.service.AdminService;
import com.civicvision.auth.dto.UserResponse;
import com.civicvision.auth.entity.UserRoleEnum;
import com.civicvision.common.dto.ApiResponse;
import com.civicvision.complaint.dto.ComplaintResponse;
import com.civicvision.complaint.entity.CategoryEnum;
import com.civicvision.complaint.entity.StatusEnum;
import com.civicvision.officer.dto.OfficerResponse;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>> getDashboard() {
        AdminDashboardResponse response = adminService.getDashboardData();
        return ResponseEntity.ok(ApiResponse.success("Admin dashboard data retrieved", response));
    }

    @GetMapping("/departments")
    public ResponseEntity<ApiResponse<List<DepartmentResponse>>> getDepartments() {
        List<DepartmentResponse> departments = adminService.getAllDepartments();
        return ResponseEntity.ok(ApiResponse.success("Departments retrieved", departments));
    }

    @GetMapping("/wards")
    public ResponseEntity<ApiResponse<List<WardResponse>>> getWards() {
        List<WardResponse> wards = adminService.getAllWards();
        return ResponseEntity.ok(ApiResponse.success("Wards retrieved", wards));
    }

    // User Management Endpoints
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<Page<UserResponse>>> getUsers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) UserRoleEnum role,
            @RequestParam(required = false) Boolean isEnabled,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<UserResponse> users = adminService.getUsers(search, role, isEnabled, pageable);
        return ResponseEntity.ok(ApiResponse.success("Users retrieved successfully", users));
    }

    @PostMapping("/users")
    public ResponseEntity<ApiResponse<UserResponse>> createUser(
            @Valid @RequestBody CreateUserRequest request,
            Authentication authentication
    ) {
        UserResponse user = adminService.createUser(request, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("User created successfully", user));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> updateUser(
            @PathVariable UUID id,
            @RequestBody UpdateUserRequest request,
            Authentication authentication
    ) {
        UserResponse user = adminService.updateUser(id, request, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("User updated successfully", user));
    }

    @PutMapping("/users/{id}/disable")
    public ResponseEntity<ApiResponse<UserResponse>> disableUser(@PathVariable UUID id, Authentication authentication) {
        UserResponse user = adminService.disableUser(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("User disabled", user));
    }

    @PutMapping("/users/{id}/enable")
    public ResponseEntity<ApiResponse<UserResponse>> enableUser(@PathVariable UUID id, Authentication authentication) {
        UserResponse user = adminService.enableUser(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("User enabled", user));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable UUID id, Authentication authentication) {
        adminService.deleteUser(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("User deleted successfully"));
    }

    @PutMapping("/users/{id}/restore")
    public ResponseEntity<ApiResponse<UserResponse>> restoreUser(@PathVariable UUID id, Authentication authentication) {
        UserResponse user = adminService.restoreUser(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("User restored successfully", user));
    }

    // Officer Management Endpoints
    @GetMapping("/officers")
    public ResponseEntity<ApiResponse<List<OfficerResponse>>> getOfficers() {
        List<OfficerResponse> officers = adminService.getAllOfficers();
        return ResponseEntity.ok(ApiResponse.success("Officers retrieved successfully", officers));
    }

    @PostMapping("/officers")
    public ResponseEntity<ApiResponse<OfficerResponse>> createOfficer(
            @Valid @RequestBody CreateOfficerAdminRequest request,
            Authentication authentication
    ) {
        OfficerResponse officer = adminService.createOfficer(request, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Officer created successfully", officer));
    }

    @PutMapping("/officers/{id}")
    public ResponseEntity<ApiResponse<OfficerResponse>> updateOfficer(
            @PathVariable UUID id,
            @RequestBody UpdateOfficerAdminRequest request,
            Authentication authentication
    ) {
        OfficerResponse officer = adminService.updateOfficer(id, request, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Officer details updated", officer));
    }

    @PutMapping("/officers/{id}/suspend")
    public ResponseEntity<ApiResponse<OfficerResponse>> suspendOfficer(@PathVariable UUID id, Authentication authentication) {
        OfficerResponse officer = adminService.suspendOfficer(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Officer suspended", officer));
    }

    @PutMapping("/officers/{id}/reactivate")
    public ResponseEntity<ApiResponse<OfficerResponse>> reactivateOfficer(@PathVariable UUID id, Authentication authentication) {
        OfficerResponse officer = adminService.reactivateOfficer(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Officer reactivated", officer));
    }

    @PutMapping("/officers/{id}/transfer")
    public ResponseEntity<ApiResponse<OfficerResponse>> transferOfficer(
            @PathVariable UUID id,
            @RequestParam(required = false) Long wardId,
            @RequestParam(required = false) Long departmentId,
            Authentication authentication
    ) {
        OfficerResponse officer = adminService.transferOfficer(id, wardId, departmentId, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Officer transfer updated", officer));
    }

    // Complaint Administration Endpoints
    @GetMapping("/complaints")
    public ResponseEntity<ApiResponse<Page<ComplaintResponse>>> getComplaints(
            @RequestParam(required = false) CategoryEnum category,
            @RequestParam(required = false) StatusEnum status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ComplaintResponse> complaints = adminService.getComplaints(category, status, pageable);
        return ResponseEntity.ok(ApiResponse.success("Complaints retrieved for administration", complaints));
    }

    @PutMapping("/complaints/assign")
    public ResponseEntity<ApiResponse<ComplaintResponse>> assignComplaint(
            @RequestBody AssignComplaintRequest request,
            Authentication authentication
    ) {
        ComplaintResponse response = adminService.assignComplaint(request, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Complaint assigned", response));
    }

    @PutMapping("/complaints/reassign")
    public ResponseEntity<ApiResponse<ComplaintResponse>> reassignComplaint(
            @RequestBody AssignComplaintRequest request,
            Authentication authentication
    ) {
        ComplaintResponse response = adminService.reassignComplaint(request, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Complaint reassigned", response));
    }

    @PutMapping("/complaints/close")
    public ResponseEntity<ApiResponse<ComplaintResponse>> closeComplaint(
            @RequestParam UUID complaintId,
            @RequestParam(required = false) String reason,
            Authentication authentication
    ) {
        ComplaintResponse response = adminService.closeComplaint(complaintId, reason, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Complaint closed by admin", response));
    }

    @PostMapping("/complaints/bulk-assign")
    public ResponseEntity<ApiResponse<Integer>> bulkAssign(@RequestBody BulkActionRequest request, Authentication authentication) {
        int count = adminService.bulkAssign(request, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Bulk assign completed", count));
    }

    @PostMapping("/complaints/bulk-close")
    public ResponseEntity<ApiResponse<Integer>> bulkClose(@RequestBody BulkActionRequest request, Authentication authentication) {
        int count = adminService.bulkClose(request, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Bulk close completed", count));
    }

    @PostMapping("/complaints/bulk-reopen")
    public ResponseEntity<ApiResponse<Integer>> bulkReopen(@RequestBody BulkActionRequest request, Authentication authentication) {
        int count = adminService.bulkReopen(request, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Bulk reopen completed", count));
    }

    @PutMapping("/complaints/{id}/escalate")
    public ResponseEntity<ApiResponse<ComplaintResponse>> escalateComplaint(@PathVariable UUID id, Authentication authentication) {
        ComplaintResponse response = adminService.escalateComplaint(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Complaint escalated", response));
    }

    // Audit Log Endpoint
    @GetMapping("/audit-logs")
    public ResponseEntity<ApiResponse<Page<AuditLogResponse>>> getAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<AuditLogResponse> logs = adminService.getAuditLogs(pageable);
        return ResponseEntity.ok(ApiResponse.success("Audit logs retrieved", logs));
    }
}
