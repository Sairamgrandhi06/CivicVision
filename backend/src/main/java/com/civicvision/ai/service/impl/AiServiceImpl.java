package com.civicvision.ai.service.impl;

import com.civicvision.ai.client.FastApiRestClient;
import com.civicvision.ai.client.FastApiRestClient.ClassificationResponse;
import com.civicvision.ai.entity.PredictionHistory;
import com.civicvision.ai.repository.PredictionHistoryRepository;
import com.civicvision.ai.service.AiService;
import com.civicvision.complaint.entity.CategoryEnum;
import com.civicvision.complaint.entity.SeverityEnum;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.Collections;
import java.util.UUID;

@Service
@SuppressWarnings("null")
public class AiServiceImpl implements AiService {

    private final FastApiRestClient fastApiRestClient;
    private final PredictionHistoryRepository predictionHistoryRepository;

    public AiServiceImpl(FastApiRestClient fastApiRestClient, PredictionHistoryRepository predictionHistoryRepository) {
        this.fastApiRestClient = fastApiRestClient;
        this.predictionHistoryRepository = predictionHistoryRepository;
    }

    @Override
    public AiTriageResult analyzeComplaintImage(UUID complaintId, String imageUrl) {
        ClassificationResponse res = classifyImage(imageUrl);
        return new AiTriageResult(res.detectedCategory(), res.predictedSeverity(), res.confidenceScore(), res.piiBlurApplied());
    }

    @Override
    @Transactional
    public ClassificationResponse classifyImage(String imageUrl) {
        long startTime = System.currentTimeMillis();
        ClassificationResponse response = fastApiRestClient.analyzeImage(imageUrl);
        long latency = System.currentTimeMillis() - startTime;

        PredictionHistory history = PredictionHistory.builder()
                .requestId(UUID.randomUUID())
                .inputType("IMAGE_CLASSIFICATION")
                .detectedCategory(response.detectedCategory())
                .predictedSeverity(response.predictedSeverity())
                .confidenceScore(response.confidenceScore())
                .httpStatus(200)
                .modelName("YOLOv8n-Infrastructure")
                .modelVersion(response.modelVersion())
                .executionTimeMs(latency)
                .piiBlurApplied(response.piiBlurApplied())
                .createdAt(OffsetDateTime.now())
                .build();

        predictionHistoryRepository.save(history);
        return response;
    }

    @Override
    @Transactional
    public FastApiRestClient.PriorityResponse predictPriority(CategoryEnum category, SeverityEnum severity, String description) {
        long startTime = System.currentTimeMillis();
        FastApiRestClient.PriorityResponse response = fastApiRestClient.predictPriority(category, severity, description);
        long latency = System.currentTimeMillis() - startTime;

        PredictionHistory history = PredictionHistory.builder()
                .requestId(UUID.randomUUID())
                .inputType("PRIORITY_PREDICTION")
                .detectedCategory(category != null ? category : CategoryEnum.POTHOLE)
                .predictedSeverity(severity != null ? severity : SeverityEnum.MEDIUM)
                .confidenceScore(response.confidence())
                .httpStatus(200)
                .modelName("PriorityHeuristic-v1")
                .modelVersion("1.0.0")
                .executionTimeMs(latency)
                .piiBlurApplied(false)
                .createdAt(OffsetDateTime.now())
                .build();

        predictionHistoryRepository.save(history);
        return response;
    }

    @Override
    @Transactional
    public FastApiRestClient.DepartmentResponse predictDepartment(CategoryEnum category, String description) {
        long startTime = System.currentTimeMillis();
        FastApiRestClient.DepartmentResponse response = fastApiRestClient.predictDepartment(category, description);
        long latency = System.currentTimeMillis() - startTime;

        PredictionHistory history = PredictionHistory.builder()
                .requestId(UUID.randomUUID())
                .inputType("DEPARTMENT_PREDICTION")
                .detectedCategory(category != null ? category : CategoryEnum.POTHOLE)
                .predictedSeverity(SeverityEnum.MEDIUM)
                .confidenceScore(response.confidence())
                .httpStatus(200)
                .modelName("DepartmentRouter-v1")
                .modelVersion("1.0.0")
                .executionTimeMs(latency)
                .piiBlurApplied(false)
                .createdAt(OffsetDateTime.now())
                .build();

        predictionHistoryRepository.save(history);
        return response;
    }

    @Override
    @Transactional
    public FastApiRestClient.DuplicateResponse detectDuplicates(Double latitude, Double longitude, String addressText) {
        return fastApiRestClient.detectDuplicates(latitude, longitude, addressText, Collections.emptyList());
    }

    @Override
    @Transactional
    public FastApiRestClient.RiskResponse assessRisk(String citizenId, CategoryEnum category, SeverityEnum severity) {
        return fastApiRestClient.assessRisk(citizenId, category, severity);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<PredictionHistory> getPredictionHistory(Pageable pageable) {
        return predictionHistoryRepository.findAll(pageable);
    }

    @Override
    public Boolean checkAiHealth() {
        return fastApiRestClient.checkHealth();
    }
}
