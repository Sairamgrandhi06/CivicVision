package com.civicvision.analytics.controller;

import com.civicvision.analytics.service.AnalyticsService;
import com.civicvision.auth.entity.User;
import com.civicvision.auth.repository.UserRepository;
import com.civicvision.common.dto.ApiResponse;
import com.civicvision.officer.entity.Officer;
import com.civicvision.officer.repository.OfficerRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;
    private final UserRepository userRepository;
    private final OfficerRepository officerRepository;

    public AnalyticsController(AnalyticsService analyticsService,
                               UserRepository userRepository,
                               OfficerRepository officerRepository) {
        this.analyticsService = analyticsService;
        this.userRepository = userRepository;
        this.officerRepository = officerRepository;
    }

    @GetMapping("/telemetry")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getExecutiveTelemetry() {
        Map<String, Object> telemetry = analyticsService.getExecutiveTelemetry();
        return ResponseEntity.ok(ApiResponse.success("Citywide telemetry retrieved", telemetry));
    }

    @GetMapping("/charts")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERVISOR')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getChartData() {
        Map<String, Object> charts = analyticsService.getChartData();
        return ResponseEntity.ok(ApiResponse.success("Chart data retrieved", charts));
    }

    @GetMapping("/monthly-trends")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERVISOR')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMonthlyTrends() {
        Map<String, Object> trends = analyticsService.getMonthlyTrends();
        return ResponseEntity.ok(ApiResponse.success("Monthly trends retrieved", trends));
    }

    @GetMapping("/gis")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERVISOR', 'FIELD_OFFICER')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getGisData(
            @RequestParam(required = false) String category) {
        Map<String, Object> gis = analyticsService.getGisData(category);
        return ResponseEntity.ok(ApiResponse.success("GIS data retrieved", gis));
    }

    @GetMapping("/hotspots")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERVISOR')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getHotspots() {
        List<Map<String, Object>> hotspots = analyticsService.getHotspots();
        return ResponseEntity.ok(ApiResponse.success("Hotspot data retrieved", hotspots));
    }

    @GetMapping("/citizen-dashboard")
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCitizenDashboard(Authentication authentication) {
        User user = userRepository.findByEmailAndIsDeletedFalse(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Map<String, Object> data = analyticsService.getCitizenDashboard(user.getId());
        return ResponseEntity.ok(ApiResponse.success("Citizen dashboard data retrieved", data));
    }

    @GetMapping("/officer-dashboard")
    @PreAuthorize("hasRole('FIELD_OFFICER')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getOfficerAnalytics(Authentication authentication) {
        User user = userRepository.findByEmailAndIsDeletedFalse(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Officer officer = officerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Officer profile not found"));
        Map<String, Object> data = analyticsService.getOfficerAnalytics(officer.getId());
        return ResponseEntity.ok(ApiResponse.success("Officer analytics retrieved", data));
    }
}
