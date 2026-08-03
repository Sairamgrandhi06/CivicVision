package com.civicvision.analytics.service.impl;

import com.civicvision.analytics.service.AnalyticsService;
import com.civicvision.auth.entity.UserRoleEnum;
import com.civicvision.auth.repository.UserRepository;
import com.civicvision.complaint.entity.Complaint;
import com.civicvision.complaint.entity.StatusEnum;
import com.civicvision.complaint.repository.ComplaintRepository;
import com.civicvision.officer.repository.OfficerRepository;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class AnalyticsServiceImpl implements AnalyticsService {

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final OfficerRepository officerRepository;

    public AnalyticsServiceImpl(ComplaintRepository complaintRepository,
                                UserRepository userRepository,
                                OfficerRepository officerRepository) {
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
        this.officerRepository = officerRepository;
    }

    @Override
    @Cacheable("analytics_telemetry")
    public Map<String, Object> getExecutiveTelemetry() {
        long totalComplaints = complaintRepository.countByIsDeletedFalse();
        long resolved = complaintRepository.countByStatusAndIsDeletedFalse(StatusEnum.RESOLVED);
        long closed = complaintRepository.countByStatusAndIsDeletedFalse(StatusEnum.CLOSED);
        long pending = complaintRepository.countByStatusAndIsDeletedFalse(StatusEnum.SUBMITTED);
        long inProgress = complaintRepository.countByStatusAndIsDeletedFalse(StatusEnum.IN_PROGRESS);
        long assigned = complaintRepository.countByStatusAndIsDeletedFalse(StatusEnum.ASSIGNED);

        long totalUsers = userRepository.countByIsDeletedFalse();
        long totalCitizens = userRepository.countByRole(UserRoleEnum.ROLE_CITIZEN);
        long totalOfficers = officerRepository.count();

        OffsetDateTime startOfToday = LocalDate.now().atStartOfDay().atOffset(ZoneOffset.UTC);
        long todayComplaints = complaintRepository.countByCreatedAtAfterAndIsDeletedFalse(startOfToday);

        OffsetDateTime startOfMonth = LocalDate.now().withDayOfMonth(1).atStartOfDay().atOffset(ZoneOffset.UTC);
        long monthlyComplaints = complaintRepository.countByCreatedAtAfterAndIsDeletedFalse(startOfMonth);

        double resolutionRate = totalComplaints > 0 ? ((double) (resolved + closed) / totalComplaints) * 100.0 : 100.0;

        // SLA compliance from real data
        long slaTotal = complaintRepository.countSlaTotal();
        long slaOnTime = complaintRepository.countSlaOnTime();
        double slaCompliance = slaTotal > 0 ? ((double) slaOnTime / slaTotal) * 100.0 : 100.0;

        double avgResolutionHours = complaintRepository.averageResolutionHours();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalComplaints", totalComplaints);
        result.put("pendingComplaints", pending);
        result.put("assignedComplaints", assigned);
        result.put("inProgressComplaints", inProgress);
        result.put("resolvedComplaints", resolved);
        result.put("closedComplaints", closed);
        result.put("todayComplaints", todayComplaints);
        result.put("monthlyComplaints", monthlyComplaints);
        result.put("totalUsers", totalUsers);
        result.put("totalCitizens", totalCitizens);
        result.put("totalOfficers", totalOfficers);
        result.put("resolutionRate", Math.round(resolutionRate * 10.0) / 10.0);
        result.put("slaCompliancePercentage", Math.round(slaCompliance * 10.0) / 10.0);
        result.put("averageResolutionHours", Math.round(avgResolutionHours * 10.0) / 10.0);
        result.put("activeFieldOfficers", totalOfficers);
        return result;
    }

    @Override
    @Cacheable("analytics_charts")
    public Map<String, Object> getChartData() {
        Map<String, Object> charts = new LinkedHashMap<>();

        // Category distribution (Pie chart)
        List<Object[]> categoryData = complaintRepository.countGroupByCategory();
        List<Map<String, Object>> categoryDist = categoryData.stream().map(row -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("label", row[0] != null ? row[0].toString() : "UNKNOWN");
            m.put("value", row[1] != null ? ((Number) row[1]).longValue() : 0L);
            return m;
        }).collect(Collectors.toList());
        charts.put("categoryDistribution", categoryDist);

        // Status distribution (Bar chart)
        List<Object[]> statusData = complaintRepository.countGroupByStatus();
        List<Map<String, Object>> statusDist = statusData.stream().map(row -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("label", row[0] != null ? row[0].toString() : "UNKNOWN");
            m.put("value", row[1] != null ? ((Number) row[1]).longValue() : 0L);
            return m;
        }).collect(Collectors.toList());
        charts.put("statusDistribution", statusDist);

        // Severity/priority distribution (Pie chart)
        List<Object[]> severityData = complaintRepository.countGroupBySeverity();
        List<Map<String, Object>> severityDist = severityData.stream().map(row -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("label", row[0] != null ? row[0].toString() : "UNKNOWN");
            m.put("value", row[1] != null ? ((Number) row[1]).longValue() : 0L);
            return m;
        }).collect(Collectors.toList());
        charts.put("priorityDistribution", severityDist);

        // Monthly trends (Line/Area chart)
        charts.put("monthlyTrends", buildMonthlyTrends());

        return charts;
    }

    @Override
    @Cacheable("analytics_monthly")
    public Map<String, Object> getMonthlyTrends() {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("monthlyTrends", buildMonthlyTrends());
        return result;
    }

    private List<Map<String, Object>> buildMonthlyTrends() {
        OffsetDateTime twelveMonthsAgo = OffsetDateTime.now().minusMonths(12);
        List<Object[]> monthlyData = complaintRepository.countMonthlyTrend(twelveMonthsAgo);

        List<Map<String, Object>> monthlyTrends = new ArrayList<>();
        for (Object[] row : monthlyData) {
            if (row == null || row.length < 3 || row[0] == null || row[1] == null) continue;
            Map<String, Object> m = new LinkedHashMap<>();
            int year = ((Number) row[0]).intValue();
            int month = ((Number) row[1]).intValue();
            String monthName = java.time.Month.of(month).getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            m.put("label", monthName + " " + year);
            m.put("month", month);
            m.put("year", year);
            m.put("count", row[2] != null ? ((Number) row[2]).longValue() : 0L);
            monthlyTrends.add(m);
        }
        return monthlyTrends;
    }

    @Override
    @Cacheable("analytics_gis")
    public Map<String, Object> getGisData(String category) {
        List<Object[]> rows;
        if (category != null && !category.trim().isEmpty()) {
            rows = complaintRepository.findWithCoordinatesByCategoryNative(category.trim().toUpperCase());
        } else {
            rows = complaintRepository.findAllWithCoordinatesNative();
        }

        List<Map<String, Object>> pins = rows.stream().map(row -> {
            Map<String, Object> pin = new LinkedHashMap<>();
            pin.put("id", row[0] != null ? row[0].toString() : null);
            pin.put("ticketNumber", row[1] != null ? row[1].toString() : null);
            pin.put("latitude", row[2] != null ? ((Number) row[2]).doubleValue() : 0.0);
            pin.put("longitude", row[3] != null ? ((Number) row[3]).doubleValue() : 0.0);
            pin.put("category", row[4] != null ? row[4].toString() : "UNKNOWN");
            pin.put("severity", row[5] != null ? row[5].toString() : "MEDIUM");
            pin.put("status", row[6] != null ? row[6].toString() : "SUBMITTED");
            pin.put("addressText", row[7] != null ? row[7].toString() : null);
            pin.put("createdAt", row[8] != null ? row[8].toString() : null);
            return pin;
        }).collect(Collectors.toList());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("pins", pins);
        result.put("totalPins", pins.size());
        return result;
    }

    @Override
    public List<Map<String, Object>> getHotspots() {
        List<Object[]> raw = complaintRepository.findHotspots();
        return raw.stream().map(row -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("latitude", ((Number) row[0]).doubleValue());
            m.put("longitude", ((Number) row[1]).doubleValue());
            m.put("intensity", ((Number) row[2]).longValue());
            return m;
        }).collect(Collectors.toList());
    }

    @Override
    public Map<String, Object> getCitizenDashboard(UUID citizenId) {
        long total = complaintRepository.countByCitizenIdAndIsDeletedFalse(citizenId);
        long pending = complaintRepository.countByCitizenIdAndStatusAndIsDeletedFalse(citizenId, StatusEnum.SUBMITTED);
        long inProgress = complaintRepository.countByCitizenIdAndStatusAndIsDeletedFalse(citizenId, StatusEnum.IN_PROGRESS);
        long assigned = complaintRepository.countByCitizenIdAndStatusAndIsDeletedFalse(citizenId, StatusEnum.ASSIGNED);
        long resolved = complaintRepository.countByCitizenIdAndStatusAndIsDeletedFalse(citizenId, StatusEnum.RESOLVED);
        long closed = complaintRepository.countByCitizenIdAndStatusAndIsDeletedFalse(citizenId, StatusEnum.CLOSED);

        List<Complaint> recentActivity = complaintRepository.findTop10ByCitizenIdAndIsDeletedFalseOrderByUpdatedAtDesc(citizenId);
        List<Map<String, Object>> timeline = recentActivity.stream().map(c -> {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("id", c.getId());
            entry.put("ticketNumber", c.getTicketNumber());
            entry.put("category", c.getCategory().name());
            entry.put("status", c.getStatus().name());
            entry.put("updatedAt", c.getUpdatedAt());
            entry.put("createdAt", c.getCreatedAt());
            return entry;
        }).collect(Collectors.toList());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalComplaints", total);
        result.put("pendingComplaints", pending);
        result.put("assignedComplaints", assigned);
        result.put("inProgressComplaints", inProgress);
        result.put("resolvedComplaints", resolved);
        result.put("closedComplaints", closed);
        result.put("recentActivity", timeline);
        return result;
    }

    @Override
    public Map<String, Object> getOfficerAnalytics(UUID officerId) {
        long totalAssigned = complaintRepository.countByAssignedOfficerIdAndIsDeletedFalse(officerId);
        long resolved = complaintRepository.countByAssignedOfficerIdAndStatusAndIsDeletedFalse(officerId, StatusEnum.RESOLVED);
        long inProgress = complaintRepository.countByAssignedOfficerIdAndStatusAndIsDeletedFalse(officerId, StatusEnum.IN_PROGRESS);
        long assigned = complaintRepository.countByAssignedOfficerIdAndStatusAndIsDeletedFalse(officerId, StatusEnum.ASSIGNED);

        OffsetDateTime startOfToday = LocalDate.now().atStartOfDay().atOffset(ZoneOffset.UTC);
        long todayTasks = complaintRepository.countByAssignedOfficerIdAndCreatedAtAfterAndIsDeletedFalse(officerId, startOfToday);

        double avgResolutionHours = complaintRepository.averageResolutionHours();
        double performanceScore = totalAssigned > 0 ? ((double) resolved / totalAssigned) * 100.0 : 0.0;

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalAssigned", totalAssigned);
        result.put("resolvedCount", resolved);
        result.put("inProgressCount", inProgress);
        result.put("assignedCount", assigned);
        result.put("completedToday", todayTasks);
        result.put("averageResolutionHours", Math.round(avgResolutionHours * 10.0) / 10.0);
        result.put("performanceScore", Math.round(performanceScore * 10.0) / 10.0);
        return result;
    }
}
