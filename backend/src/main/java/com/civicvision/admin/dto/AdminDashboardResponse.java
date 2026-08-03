package com.civicvision.admin.dto;

import java.util.List;
import java.util.Map;

public class AdminDashboardResponse {
    private long totalUsers;
    private long totalCitizens;
    private long totalOfficers;
    private long totalComplaints;
    private long pendingComplaints;
    private long inProgressComplaints;
    private long resolvedComplaints;
    private long closedComplaints;
    private long todayComplaints;
    private long monthlyComplaints;
    private double resolutionRate;
    private double slaCompliance;
    private List<Map<String, Object>> officerPerformance;
    private List<Map<String, Object>> departmentStatistics;

    public AdminDashboardResponse() {}

    public AdminDashboardResponse(long totalUsers, long totalCitizens, long totalOfficers, long totalComplaints,
                                  long pendingComplaints, long inProgressComplaints, long resolvedComplaints,
                                  long closedComplaints, long todayComplaints, long monthlyComplaints,
                                  double resolutionRate, double slaCompliance,
                                  List<Map<String, Object>> officerPerformance,
                                  List<Map<String, Object>> departmentStatistics) {
        this.totalUsers = totalUsers;
        this.totalCitizens = totalCitizens;
        this.totalOfficers = totalOfficers;
        this.totalComplaints = totalComplaints;
        this.pendingComplaints = pendingComplaints;
        this.inProgressComplaints = inProgressComplaints;
        this.resolvedComplaints = resolvedComplaints;
        this.closedComplaints = closedComplaints;
        this.todayComplaints = todayComplaints;
        this.monthlyComplaints = monthlyComplaints;
        this.resolutionRate = resolutionRate;
        this.slaCompliance = slaCompliance;
        this.officerPerformance = officerPerformance;
        this.departmentStatistics = departmentStatistics;
    }

    public long getTotalUsers() { return totalUsers; }
    public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }

    public long getTotalCitizens() { return totalCitizens; }
    public void setTotalCitizens(long totalCitizens) { this.totalCitizens = totalCitizens; }

    public long getTotalOfficers() { return totalOfficers; }
    public void setTotalOfficers(long totalOfficers) { this.totalOfficers = totalOfficers; }

    public long getTotalComplaints() { return totalComplaints; }
    public void setTotalComplaints(long totalComplaints) { this.totalComplaints = totalComplaints; }

    public long getPendingComplaints() { return pendingComplaints; }
    public void setPendingComplaints(long pendingComplaints) { this.pendingComplaints = pendingComplaints; }

    public long getInProgressComplaints() { return inProgressComplaints; }
    public void setInProgressComplaints(long inProgressComplaints) { this.inProgressComplaints = inProgressComplaints; }

    public long getResolvedComplaints() { return resolvedComplaints; }
    public void setResolvedComplaints(long resolvedComplaints) { this.resolvedComplaints = resolvedComplaints; }

    public long getClosedComplaints() { return closedComplaints; }
    public void setClosedComplaints(long closedComplaints) { this.closedComplaints = closedComplaints; }

    public long getTodayComplaints() { return todayComplaints; }
    public void setTodayComplaints(long todayComplaints) { this.todayComplaints = todayComplaints; }

    public long getMonthlyComplaints() { return monthlyComplaints; }
    public void setMonthlyComplaints(long monthlyComplaints) { this.monthlyComplaints = monthlyComplaints; }

    public double getResolutionRate() { return resolutionRate; }
    public void setResolutionRate(double resolutionRate) { this.resolutionRate = resolutionRate; }

    public double getSlaCompliance() { return slaCompliance; }
    public void setSlaCompliance(double slaCompliance) { this.slaCompliance = slaCompliance; }

    public List<Map<String, Object>> getOfficerPerformance() { return officerPerformance; }
    public void setOfficerPerformance(List<Map<String, Object>> officerPerformance) { this.officerPerformance = officerPerformance; }

    public List<Map<String, Object>> getDepartmentStatistics() { return departmentStatistics; }
    public void setDepartmentStatistics(List<Map<String, Object>> departmentStatistics) { this.departmentStatistics = departmentStatistics; }
}
