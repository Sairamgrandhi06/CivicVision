package com.civicvision.ai.controller;

import com.civicvision.ai.client.FastApiRestClient;
import com.civicvision.ai.client.FastApiRestClient.ClassificationResponse;
import com.civicvision.ai.entity.PredictionHistory;
import com.civicvision.ai.service.AiService;
import com.civicvision.common.dto.ApiResponse;
import com.civicvision.complaint.entity.CategoryEnum;
import com.civicvision.complaint.entity.SeverityEnum;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/ai")
public class AiController {

    private final AiService aiService;

    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/classify")
    public ResponseEntity<ApiResponse<ClassificationResponse>> classifyImage(@RequestParam(required = false) String imageUrl) {
        String url = imageUrl != null && !imageUrl.isBlank() ? imageUrl : "http://example.com/infrastructure.jpg";
        ClassificationResponse response = aiService.classifyImage(url);
        return ResponseEntity.ok(ApiResponse.success("Image classified successfully", response));
    }

    @PostMapping("/image")
    public ResponseEntity<ApiResponse<ClassificationResponse>> analyzeImage(@RequestParam(required = false) String imageUrl) {
        return classifyImage(imageUrl);
    }

    @PostMapping("/priority")
    public ResponseEntity<ApiResponse<FastApiRestClient.PriorityResponse>> predictPriority(
            @RequestParam(required = false) CategoryEnum category,
            @RequestParam(required = false) SeverityEnum severity,
            @RequestParam(required = false) String description
    ) {
        FastApiRestClient.PriorityResponse response = aiService.predictPriority(category, severity, description);
        return ResponseEntity.ok(ApiResponse.success("Priority predicted successfully", response));
    }

    @PostMapping("/department")
    public ResponseEntity<ApiResponse<FastApiRestClient.DepartmentResponse>> predictDepartment(
            @RequestParam(required = false) CategoryEnum category,
            @RequestParam(required = false) String description
    ) {
        FastApiRestClient.DepartmentResponse response = aiService.predictDepartment(category, description);
        return ResponseEntity.ok(ApiResponse.success("Department predicted successfully", response));
    }

    @PostMapping("/duplicate")
    public ResponseEntity<ApiResponse<FastApiRestClient.DuplicateResponse>> detectDuplicates(
            @RequestParam(required = false) Double latitude,
            @RequestParam(required = false) Double longitude,
            @RequestParam(required = false) String addressText
    ) {
        FastApiRestClient.DuplicateResponse response = aiService.detectDuplicates(latitude, longitude, addressText);
        return ResponseEntity.ok(ApiResponse.success("Duplicate check completed", response));
    }

    @PostMapping("/risk")
    public ResponseEntity<ApiResponse<FastApiRestClient.RiskResponse>> assessRisk(
            @RequestParam(required = false) String citizenId,
            @RequestParam(required = false) CategoryEnum category,
            @RequestParam(required = false) SeverityEnum severity
    ) {
        FastApiRestClient.RiskResponse response = aiService.assessRisk(citizenId, category, severity);
        return ResponseEntity.ok(ApiResponse.success("Risk assessment completed", response));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<Page<PredictionHistory>>> getHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<PredictionHistory> history = aiService.getPredictionHistory(pageable);
        return ResponseEntity.ok(ApiResponse.success("Prediction history retrieved", history));
    }

    @GetMapping("/health")
    public ResponseEntity<ApiResponse<Boolean>> checkHealth() {
        Boolean isHealthy = aiService.checkAiHealth();
        return ResponseEntity.ok(ApiResponse.success("AI microservice health check completed", isHealthy));
    }
}
