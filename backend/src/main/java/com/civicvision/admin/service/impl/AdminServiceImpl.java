package com.civicvision.admin.service.impl;

import com.civicvision.admin.dto.*;
import com.civicvision.admin.entity.AuditLog;
import com.civicvision.admin.entity.Department;
import com.civicvision.admin.entity.Ward;
import com.civicvision.admin.repository.AuditLogRepository;
import com.civicvision.admin.repository.DepartmentRepository;
import com.civicvision.admin.repository.WardRepository;
import com.civicvision.admin.service.AdminService;
import com.civicvision.auth.dto.UserResponse;
import com.civicvision.auth.entity.User;
import com.civicvision.auth.entity.UserRoleEnum;
import com.civicvision.auth.repository.UserRepository;
import com.civicvision.complaint.dto.ComplaintResponse;
import com.civicvision.complaint.entity.CategoryEnum;
import com.civicvision.complaint.entity.Complaint;
import com.civicvision.complaint.entity.StatusEnum;
import com.civicvision.complaint.mapper.ComplaintMapper;
import com.civicvision.complaint.repository.ComplaintRepository;
import com.civicvision.officer.dto.OfficerResponse;
import com.civicvision.officer.entity.Officer;
import com.civicvision.officer.repository.OfficerRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.*;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class AdminServiceImpl implements AdminService {

    private final DepartmentRepository departmentRepository;
    private final WardRepository wardRepository;
    private final UserRepository userRepository;
    private final OfficerRepository officerRepository;
    private final ComplaintRepository complaintRepository;
    private final AuditLogRepository auditLogRepository;
    private final ComplaintMapper complaintMapper;
    private final PasswordEncoder passwordEncoder;

    public AdminServiceImpl(DepartmentRepository departmentRepository,
                            WardRepository wardRepository,
                            UserRepository userRepository,
                            OfficerRepository officerRepository,
                            ComplaintRepository complaintRepository,
                            AuditLogRepository auditLogRepository,
                            ComplaintMapper complaintMapper,
                            PasswordEncoder passwordEncoder) {
        this.departmentRepository = departmentRepository;
        this.wardRepository = wardRepository;
        this.userRepository = userRepository;
        this.officerRepository = officerRepository;
        this.complaintRepository = complaintRepository;
        this.auditLogRepository = auditLogRepository;
        this.complaintMapper = complaintMapper;
        this.passwordEncoder = passwordEncoder;
    }

    private void logAudit(String adminEmail, String action, String module, String details) {
        AuditLog log = AuditLog.builder()
                .userEmail(adminEmail)
                .action(action)
                .module(module)
                .details(details)
                .ipAddress("127.0.0.1")
                .createdAt(OffsetDateTime.now())
                .build();
        auditLogRepository.save(log);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAllDepartments() {
        return departmentRepository.findAll().stream().map(this::mapDepartment).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<WardResponse> getAllWards() {
        return wardRepository.findAll().stream().map(this::mapWard).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboardData() {
        long totalUsers = userRepository.countByIsDeletedFalse();
        long totalCitizens = userRepository.countByRole(UserRoleEnum.ROLE_CITIZEN);
        long totalOfficers = officerRepository.count();
        long totalComplaints = complaintRepository.countByIsDeletedFalse();
        long pendingComplaints = complaintRepository.countByStatusAndIsDeletedFalse(StatusEnum.SUBMITTED);
        long inProgressComplaints = complaintRepository.countByStatusAndIsDeletedFalse(StatusEnum.IN_PROGRESS);
        long resolvedComplaints = complaintRepository.countByStatusAndIsDeletedFalse(StatusEnum.RESOLVED);
        long closedComplaints = complaintRepository.countByStatusAndIsDeletedFalse(StatusEnum.CLOSED);

        OffsetDateTime startOfToday = LocalDate.now().atStartOfDay().atOffset(ZoneOffset.UTC);
        long todayComplaints = complaintRepository.countByCreatedAtAfterAndIsDeletedFalse(startOfToday);

        OffsetDateTime startOfMonth = LocalDate.now().withDayOfMonth(1).atStartOfDay().atOffset(ZoneOffset.UTC);
        long monthlyComplaints = complaintRepository.countByCreatedAtAfterAndIsDeletedFalse(startOfMonth);

        double resolutionRate = totalComplaints > 0 ? ((double) (resolvedComplaints + closedComplaints) / totalComplaints) * 100.0 : 100.0;
        long slaTotal = complaintRepository.countSlaTotal();
        long slaOnTime = complaintRepository.countSlaOnTime();
        double slaCompliance = slaTotal > 0 ? ((double) slaOnTime / slaTotal) * 100.0 : 100.0;


        List<Map<String, Object>> officerPerf = officerRepository.findAll().stream().map(off -> {
            Map<String, Object> map = new HashMap<>();
            map.put("officerId", off.getId());
            map.put("officerName", off.getUser() != null ? off.getUser().getFullName() : "Officer");
            map.put("assignedCount", complaintRepository.countByAssignedOfficerIdAndIsDeletedFalse(off.getId()));
            map.put("resolvedCount", complaintRepository.countByAssignedOfficerIdAndStatusAndIsDeletedFalse(off.getId(), StatusEnum.RESOLVED));
            return map;
        }).collect(Collectors.toList());

        List<Map<String, Object>> deptStats = departmentRepository.findAll().stream().map(dept -> {
            Map<String, Object> map = new HashMap<>();
            map.put("departmentName", dept.getName());
            map.put("totalOfficers", officerRepository.findAll().stream().filter(o -> o.getDepartmentId() != null && o.getDepartmentId().equals(dept.getId())).count());
            return map;
        }).collect(Collectors.toList());

        return new AdminDashboardResponse(totalUsers, totalCitizens, totalOfficers, totalComplaints,
                pendingComplaints, inProgressComplaints, resolvedComplaints, closedComplaints,
                todayComplaints, monthlyComplaints, Math.round(resolutionRate * 10.0) / 10.0, slaCompliance,
                officerPerf, deptStats);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UserResponse> getUsers(String search, UserRoleEnum role, Boolean isEnabled, Pageable pageable) {
        return userRepository.findByIsDeletedFalseOrderByCreatedAtDesc(pageable).map(this::mapUserToResponse);
    }

    @Override
    @Transactional
    public UserResponse createUser(CreateUserRequest request, String adminEmail) {
        if (userRepository.existsByEmailAndIsDeletedFalse(request.getEmail())) {
            throw new IllegalArgumentException("User already exists with email: " + request.getEmail());
        }

        Set<UserRoleEnum> roles = new HashSet<>();
        roles.add(request.getRole());

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .phoneNumber(request.getPhoneNumber())
                .roles(roles)
                .isActive(true)
                .isDeleted(false)
                .build();

        logAudit(adminEmail, "CREATE_USER", "USER_MANAGEMENT", "Created user " + request.getEmail() + " with role " + request.getRole());
        return mapUserToResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse updateUser(UUID id, UpdateUserRequest request, String adminEmail) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found: " + id));
        if (request.getFullName() != null) user.setFullName(request.getFullName());
        if (request.getPhoneNumber() != null) user.setPhoneNumber(request.getPhoneNumber());

        if (request.getRole() != null) {
            Set<UserRoleEnum> roles = new HashSet<>();
            roles.add(request.getRole());
            user.setRoles(roles);
        }

        logAudit(adminEmail, "UPDATE_USER", "USER_MANAGEMENT", "Updated user " + user.getEmail());
        return mapUserToResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse disableUser(UUID id, String adminEmail) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found: " + id));
        user.setIsActive(false);
        logAudit(adminEmail, "DISABLE_USER", "USER_MANAGEMENT", "Disabled user " + user.getEmail());
        return mapUserToResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse enableUser(UUID id, String adminEmail) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found: " + id));
        user.setIsActive(true);
        logAudit(adminEmail, "ENABLE_USER", "USER_MANAGEMENT", "Enabled user " + user.getEmail());
        return mapUserToResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public void deleteUser(UUID id, String adminEmail) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found: " + id));
        user.setIsDeleted(true);
        userRepository.save(user);
        logAudit(adminEmail, "DELETE_USER", "USER_MANAGEMENT", "Soft deleted user " + user.getEmail());
    }

    @Override
    @Transactional
    public UserResponse restoreUser(UUID id, String adminEmail) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found: " + id));
        user.setIsDeleted(false);
        logAudit(adminEmail, "RESTORE_USER", "USER_MANAGEMENT", "Restored user " + user.getEmail());
        return mapUserToResponse(userRepository.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public List<OfficerResponse> getAllOfficers() {
        return officerRepository.findAll().stream().map(this::mapOfficerToResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public OfficerResponse createOfficer(CreateOfficerAdminRequest request, String adminEmail) {
        CreateUserRequest userReq = new CreateUserRequest();
        userReq.setFullName(request.getFullName());
        userReq.setEmail(request.getEmail());
        userReq.setPassword(request.getPassword());
        userReq.setPhoneNumber(request.getPhoneNumber());
        userReq.setRole(UserRoleEnum.ROLE_FIELD_OFFICER);

        UserResponse userResp = createUser(userReq, adminEmail);
        User user = userRepository.findById(userResp.getId()).orElseThrow();

        Officer officer = Officer.builder()
                .user(user)
                .badgeNumber(request.getBadgeNumber())
                .departmentId(request.getDepartmentId())
                .wardId(request.getWardId())
                .isAvailable(true)
                .build();

        logAudit(adminEmail, "CREATE_OFFICER", "OFFICER_MANAGEMENT", "Created officer " + request.getBadgeNumber());
        return mapOfficerToResponse(officerRepository.save(officer));
    }

    @Override
    @Transactional
    public OfficerResponse updateOfficer(UUID id, UpdateOfficerAdminRequest request, String adminEmail) {
        Officer officer = officerRepository.findById(id).orElseThrow(() -> new RuntimeException("Officer not found: " + id));
        if (request.getBadgeNumber() != null) officer.setBadgeNumber(request.getBadgeNumber());
        if (request.getDepartmentId() != null) officer.setDepartmentId(request.getDepartmentId());
        if (request.getWardId() != null) officer.setWardId(request.getWardId());
        if (request.getActive() != null) officer.setIsAvailable(request.getActive());

        logAudit(adminEmail, "UPDATE_OFFICER", "OFFICER_MANAGEMENT", "Updated officer " + officer.getBadgeNumber());
        return mapOfficerToResponse(officerRepository.save(officer));
    }

    @Override
    @Transactional
    public OfficerResponse suspendOfficer(UUID id, String adminEmail) {
        Officer officer = officerRepository.findById(id).orElseThrow(() -> new RuntimeException("Officer not found: " + id));
        officer.setIsAvailable(false);
        logAudit(adminEmail, "SUSPEND_OFFICER", "OFFICER_MANAGEMENT", "Suspended officer " + officer.getBadgeNumber());
        return mapOfficerToResponse(officerRepository.save(officer));
    }

    @Override
    @Transactional
    public OfficerResponse reactivateOfficer(UUID id, String adminEmail) {
        Officer officer = officerRepository.findById(id).orElseThrow(() -> new RuntimeException("Officer not found: " + id));
        officer.setIsAvailable(true);
        logAudit(adminEmail, "REACTIVATE_OFFICER", "OFFICER_MANAGEMENT", "Reactivated officer " + officer.getBadgeNumber());
        return mapOfficerToResponse(officerRepository.save(officer));
    }

    @Override
    @Transactional
    public OfficerResponse transferOfficer(UUID id, Long wardId, Long departmentId, String adminEmail) {
        Officer officer = officerRepository.findById(id).orElseThrow(() -> new RuntimeException("Officer not found: " + id));
        if (wardId != null) officer.setWardId(wardId);
        if (departmentId != null) officer.setDepartmentId(departmentId);
        logAudit(adminEmail, "TRANSFER_OFFICER", "OFFICER_MANAGEMENT", "Transferred officer " + officer.getBadgeNumber() + " to ward " + wardId);
        return mapOfficerToResponse(officerRepository.save(officer));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ComplaintResponse> getComplaints(CategoryEnum category, StatusEnum status, Pageable pageable) {
        if (category != null && status != null) {
            return complaintRepository.findByCategoryAndStatusAndIsDeletedFalseOrderByCreatedAtDesc(category, status, pageable).map(complaintMapper::toComplaintResponse);
        }
        return complaintRepository.findByIsDeletedFalseOrderByCreatedAtDesc(pageable).map(complaintMapper::toComplaintResponse);
    }

    @Override
    @Transactional
    public ComplaintResponse assignComplaint(AssignComplaintRequest request, String adminEmail) {
        Complaint complaint = complaintRepository.findByIdAndIsDeletedFalse(request.getComplaintId())
                .orElseThrow(() -> new RuntimeException("Complaint not found: " + request.getComplaintId()));
        Officer officer = officerRepository.findById(request.getOfficerId())
                .orElseThrow(() -> new RuntimeException("Officer not found: " + request.getOfficerId()));

        complaint.setAssignedOfficerId(officer.getId());
        complaint.setStatus(StatusEnum.ASSIGNED);
        complaint.setUpdatedAt(OffsetDateTime.now());

        logAudit(adminEmail, "ASSIGN_COMPLAINT", "COMPLAINT_ADMIN", "Assigned complaint " + complaint.getTicketNumber() + " to officer " + officer.getBadgeNumber());
        return complaintMapper.toComplaintResponse(complaintRepository.save(complaint));
    }

    @Override
    @Transactional
    public ComplaintResponse reassignComplaint(AssignComplaintRequest request, String adminEmail) {
        return assignComplaint(request, adminEmail);
    }

    @Override
    @Transactional
    public ComplaintResponse closeComplaint(UUID complaintId, String reason, String adminEmail) {
        Complaint complaint = complaintRepository.findByIdAndIsDeletedFalse(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found: " + complaintId));
        complaint.setStatus(StatusEnum.CLOSED);
        complaint.setResolutionNotes(reason != null ? reason : "Closed by administrator.");
        complaint.setUpdatedAt(OffsetDateTime.now());

        logAudit(adminEmail, "CLOSE_COMPLAINT", "COMPLAINT_ADMIN", "Closed complaint " + complaint.getTicketNumber());
        return complaintMapper.toComplaintResponse(complaintRepository.save(complaint));
    }

    @Override
    @Transactional
    public int bulkAssign(BulkActionRequest request, String adminEmail) {
        if (request.getComplaintIds() == null || request.getOfficerId() == null) return 0;
        int count = 0;
        for (UUID cid : request.getComplaintIds()) {
            AssignComplaintRequest req = new AssignComplaintRequest();
            req.setComplaintId(cid);
            req.setOfficerId(request.getOfficerId());
            assignComplaint(req, adminEmail);
            count++;
        }
        return count;
    }

    @Override
    @Transactional
    public int bulkClose(BulkActionRequest request, String adminEmail) {
        if (request.getComplaintIds() == null) return 0;
        int count = 0;
        for (UUID cid : request.getComplaintIds()) {
            closeComplaint(cid, request.getReason(), adminEmail);
            count++;
        }
        return count;
    }

    @Override
    @Transactional
    public int bulkReopen(BulkActionRequest request, String adminEmail) {
        if (request.getComplaintIds() == null) return 0;
        int count = 0;
        for (UUID cid : request.getComplaintIds()) {
            Complaint complaint = complaintRepository.findByIdAndIsDeletedFalse(cid).orElse(null);
            if (complaint != null) {
                complaint.setStatus(StatusEnum.IN_PROGRESS);
                complaint.setUpdatedAt(OffsetDateTime.now());
                complaintRepository.save(complaint);
                count++;
            }
        }
        logAudit(adminEmail, "BULK_REOPEN", "COMPLAINT_ADMIN", "Bulk reopened " + count + " complaints");
        return count;
    }

    @Override
    @Transactional
    public ComplaintResponse escalateComplaint(UUID complaintId, String adminEmail) {
        Complaint complaint = complaintRepository.findByIdAndIsDeletedFalse(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found: " + complaintId));
        complaint.setOfficerRemarks("ESCALATED TO SUPERVISOR PRIORITY DIRECTIVE.");
        complaint.setUpdatedAt(OffsetDateTime.now());

        logAudit(adminEmail, "ESCALATE_COMPLAINT", "COMPLAINT_ADMIN", "Escalated complaint " + complaint.getTicketNumber());
        return complaintMapper.toComplaintResponse(complaintRepository.save(complaint));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AuditLogResponse> getAuditLogs(Pageable pageable) {
        return auditLogRepository.findAllByOrderByCreatedAtDesc(pageable).map(log -> new AuditLogResponse(
                log.getId(), log.getUserEmail(), log.getAction(), log.getModule(), log.getDetails(), log.getIpAddress(), log.getCreatedAt()
        ));
    }

    private UserResponse mapUserToResponse(User user) {
        if (user == null) return null;
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phoneNumber(user.getPhoneNumber())
                .roles(user.getRoles())
                .build();
    }

    private OfficerResponse mapOfficerToResponse(Officer officer) {
        if (officer == null) return null;
        long assignedCount = complaintRepository.countByAssignedOfficerIdAndIsDeletedFalse(officer.getId());
        long resolvedCount = complaintRepository.countByAssignedOfficerIdAndStatusAndIsDeletedFalse(officer.getId(), StatusEnum.RESOLVED);

        return OfficerResponse.builder()
                .id(officer.getId())
                .userId(officer.getUser() != null ? officer.getUser().getId() : null)
                .fullName(officer.getUser() != null ? officer.getUser().getFullName() : null)
                .email(officer.getUser() != null ? officer.getUser().getEmail() : null)
                .phoneNumber(officer.getUser() != null ? officer.getUser().getPhoneNumber() : null)
                .badgeNumber(officer.getBadgeNumber())
                .departmentId(officer.getDepartmentId())
                .wardId(officer.getWardId())
                .isAvailable(officer.getIsAvailable())
                .totalAssignedComplaints((int) assignedCount)
                .totalResolvedComplaints((int) resolvedCount)
                .build();
    }

    private DepartmentResponse mapDepartment(Department dept) {
        return DepartmentResponse.builder()
                .id(dept.getId())
                .code(dept.getCode())
                .name(dept.getName())
                .description(dept.getDescription())
                .contactEmail(dept.getContactEmail())
                .build();
    }

    private WardResponse mapWard(Ward ward) {
        return WardResponse.builder()
                .id(ward.getId())
                .wardNumber(ward.getWardNumber())
                .wardName(ward.getWardName())
                .build();
    }
}
