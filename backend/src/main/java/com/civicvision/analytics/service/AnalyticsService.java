package com.civicvision.analytics.service;

import java.util.List;
import java.util.Map;
import java.util.UUID;

public interface AnalyticsService {
    Map<String, Object> getExecutiveTelemetry();
    Map<String, Object> getChartData();
    Map<String, Object> getGisData(String category);
    Map<String, Object> getCitizenDashboard(UUID citizenId);
    Map<String, Object> getOfficerAnalytics(UUID officerId);
    List<Map<String, Object>> getHotspots();
    Map<String, Object> getMonthlyTrends();
}
