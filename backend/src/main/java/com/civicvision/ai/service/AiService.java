package com.civicvision.ai.service;

import com.civicvision.ai.client.FastApiRestClient;
import com.civicvision.ai.entity.PredictionHistory;
import com.civicvision.complaint.entity.CategoryEnum;
import com.civicvision.complaint.entity.SeverityEnum;
import com.civicvision.complaint.service.AiAnalysisServiceHook;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface AiService extends AiAnalysisServiceHook {
    FastApiRestClient.ClassificationResponse classifyImage(String imageUrl);
    FastApiRestClient.PriorityResponse predictPriority(CategoryEnum category, SeverityEnum severity, String description);
    FastApiRestClient.DepartmentResponse predictDepartment(CategoryEnum category, String description);
    FastApiRestClient.DuplicateResponse detectDuplicates(Double latitude, Double longitude, String addressText);
    FastApiRestClient.RiskResponse assessRisk(String citizenId, CategoryEnum category, SeverityEnum severity);
    Page<PredictionHistory> getPredictionHistory(Pageable pageable);
    Boolean checkAiHealth();
}
