package com.civicvision.complaint.service;

import com.civicvision.complaint.entity.CategoryEnum;
import com.civicvision.complaint.entity.SeverityEnum;

import java.util.UUID;

public interface AiAnalysisServiceHook {
    record AiTriageResult(
            CategoryEnum category,
            SeverityEnum severity,
            Double confidence,
            Boolean piiBlurApplied
    ) {}

    AiTriageResult analyzeComplaintImage(UUID complaintId, String imageUrl);
}
