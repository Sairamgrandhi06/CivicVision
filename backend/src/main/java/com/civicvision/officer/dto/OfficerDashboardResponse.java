package com.civicvision.officer.dto;

import com.civicvision.complaint.dto.ComplaintResponse;

import java.util.List;

public class OfficerDashboardResponse {
    private long totalAssigned;
    private long pendingCount;
    private long inProgressCount;
    private long completedCount;
    private long todayTasksCount;
    private List<ComplaintResponse> assignments;

    public OfficerDashboardResponse() {}

    public OfficerDashboardResponse(long totalAssigned, long pendingCount, long inProgressCount, long completedCount, long todayTasksCount, List<ComplaintResponse> assignments) {
        this.totalAssigned = totalAssigned;
        this.pendingCount = pendingCount;
        this.inProgressCount = inProgressCount;
        this.completedCount = completedCount;
        this.todayTasksCount = todayTasksCount;
        this.assignments = assignments;
    }

    public long getTotalAssigned() { return totalAssigned; }
    public void setTotalAssigned(long totalAssigned) { this.totalAssigned = totalAssigned; }

    public long getPendingCount() { return pendingCount; }
    public void setPendingCount(long pendingCount) { this.pendingCount = pendingCount; }

    public long getInProgressCount() { return inProgressCount; }
    public void setInProgressCount(long inProgressCount) { this.inProgressCount = inProgressCount; }

    public long getCompletedCount() { return completedCount; }
    public void setCompletedCount(long completedCount) { this.completedCount = completedCount; }

    public long getTodayTasksCount() { return todayTasksCount; }
    public void setTodayTasksCount(long todayTasksCount) { this.todayTasksCount = todayTasksCount; }

    public List<ComplaintResponse> getAssignments() { return assignments; }
    public void setAssignments(List<ComplaintResponse> assignments) { this.assignments = assignments; }
}
