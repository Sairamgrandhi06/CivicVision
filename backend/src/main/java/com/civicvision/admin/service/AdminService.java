package com.civicvision.admin.service;

import com.civicvision.admin.dto.*;
import com.civicvision.auth.dto.UserResponse;
import com.civicvision.auth.entity.UserRoleEnum;
import com.civicvision.complaint.dto.ComplaintResponse;
import com.civicvision.complaint.entity.CategoryEnum;
import com.civicvision.complaint.entity.StatusEnum;
import com.civicvision.officer.dto.OfficerResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface AdminService {
    List<DepartmentResponse> getAllDepartments();
    List<WardResponse> getAllWards();
    AdminDashboardResponse getDashboardData();

    Page<UserResponse> getUsers(String search, UserRoleEnum role, Boolean isEnabled, Pageable pageable);
    UserResponse createUser(CreateUserRequest request, String adminEmail);
    UserResponse updateUser(UUID id, UpdateUserRequest request, String adminEmail);
    UserResponse disableUser(UUID id, String adminEmail);
    UserResponse enableUser(UUID id, String adminEmail);
    void deleteUser(UUID id, String adminEmail);
    UserResponse restoreUser(UUID id, String adminEmail);

    List<OfficerResponse> getAllOfficers();
    OfficerResponse createOfficer(CreateOfficerAdminRequest request, String adminEmail);
    OfficerResponse updateOfficer(UUID id, UpdateOfficerAdminRequest request, String adminEmail);
    OfficerResponse suspendOfficer(UUID id, String adminEmail);
    OfficerResponse reactivateOfficer(UUID id, String adminEmail);
    OfficerResponse transferOfficer(UUID id, Long wardId, Long departmentId, String adminEmail);

    Page<ComplaintResponse> getComplaints(CategoryEnum category, StatusEnum status, Pageable pageable);
    ComplaintResponse assignComplaint(AssignComplaintRequest request, String adminEmail);
    ComplaintResponse reassignComplaint(AssignComplaintRequest request, String adminEmail);
    ComplaintResponse closeComplaint(UUID complaintId, String reason, String adminEmail);
    int bulkAssign(BulkActionRequest request, String adminEmail);
    int bulkClose(BulkActionRequest request, String adminEmail);
    int bulkReopen(BulkActionRequest request, String adminEmail);
    ComplaintResponse escalateComplaint(UUID complaintId, String adminEmail);

    Page<AuditLogResponse> getAuditLogs(Pageable pageable);
}
