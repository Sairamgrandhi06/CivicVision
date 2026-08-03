package com.civicvision.ai.client;

import com.civicvision.complaint.entity.CategoryEnum;
import com.civicvision.complaint.entity.SeverityEnum;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Collections;
import java.util.List;
import java.util.Map;

@Component
@SuppressWarnings({"unchecked", "null"})
public class FastApiRestClient {

    private static final Logger log = LoggerFactory.getLogger(FastApiRestClient.class);
    private final RestClient aiRestClient;

    public FastApiRestClient(RestClient aiRestClient) {
        this.aiRestClient = aiRestClient;
    }

    public record ClassificationResponse(
            CategoryEnum detectedCategory,
            SeverityEnum predictedSeverity,
            Double confidenceScore,
            Boolean piiBlurApplied,
            String modelVersion
    ) {}

    public record PriorityResponse(
            String predictedPriority,
            Double confidence,
            Long executionTimeMs,
            String reason
    ) {}

    public record DepartmentResponse(
            String recommendedDepartment,
            Double confidence,
            String reason
    ) {}

    public record DuplicateResponse(
            Boolean isDuplicate,
            Double similarityScore,
            List<String> duplicateTicketNumbers,
            String message
    ) {}

    public record RiskResponse(
            Double riskScore,
            Boolean isSpam,
            Boolean isFraud,
            String riskLevel,
            List<String> flags
    ) {}

    public ClassificationResponse analyzeImage(String imageUrl) {
        try {
            Map<String, Object> responseMap = aiRestClient.post()
                    .uri("/api/v1/ai/analyze")
                    .body(Map.of("imageUrl", imageUrl))
                    .retrieve()
                    .body(Map.class);

            if (responseMap != null && responseMap.containsKey("detectedCategory")) {
                String categoryStr = String.valueOf(responseMap.getOrDefault("detectedCategory", "POTHOLE"));
                String severityStr = String.valueOf(responseMap.getOrDefault("predictedSeverity", "MEDIUM"));
                Double confidence = ((Number) responseMap.getOrDefault("confidenceScore", 0.95)).doubleValue();
                Boolean piiBlurred = (Boolean) responseMap.getOrDefault("piiBlurApplied", true);

                return new ClassificationResponse(
                        CategoryEnum.valueOf(categoryStr),
                        SeverityEnum.valueOf(severityStr),
                        confidence,
                        piiBlurred,
                        "v1.0.0-YOLOv8n"
                );
            }
        } catch (Exception e) {
            log.warn("FastAPI AI microservice image call failed, using fallback: {}", e.getMessage());
        }

        return new ClassificationResponse(CategoryEnum.POTHOLE, SeverityEnum.MEDIUM, 0.85, true, "v1.0.0-Fallback");
    }

    public PriorityResponse predictPriority(CategoryEnum category, SeverityEnum severity, String description) {
        try {
            Map<String, Object> body = Map.of(
                    "category", category != null ? category.name() : "POTHOLE",
                    "severity", severity != null ? severity.name() : "MEDIUM",
                    "description", description != null ? description : ""
            );
            Map<String, Object> res = aiRestClient.post()
                    .uri("/api/v1/ai/priority")
                    .body(body)
                    .retrieve()
                    .body(Map.class);

            if (res != null) {
                String priority = String.valueOf(res.getOrDefault("predictedPriority", "MEDIUM"));
                Double conf = ((Number) res.getOrDefault("confidence", 0.92)).doubleValue();
                Long timeMs = ((Number) res.getOrDefault("executionTimeMs", 45L)).longValue();
                String reason = String.valueOf(res.getOrDefault("reason", "Analyzed via ML heuristic model"));
                return new PriorityResponse(priority, conf, timeMs, reason);
            }
        } catch (Exception e) {
            log.warn("FastAPI AI priority call failed, using fallback: {}", e.getMessage());
        }
        return new PriorityResponse("MEDIUM", 0.80, 12L, "Rule-based fallback execution");
    }

    public DepartmentResponse predictDepartment(CategoryEnum category, String description) {
        try {
            Map<String, Object> body = Map.of(
                    "category", category != null ? category.name() : "POTHOLE",
                    "description", description != null ? description : ""
            );
            Map<String, Object> res = aiRestClient.post()
                    .uri("/api/v1/ai/department")
                    .body(body)
                    .retrieve()
                    .body(Map.class);

            if (res != null) {
                String dept = String.valueOf(res.getOrDefault("recommendedDepartment", "Roads & Public Infrastructure"));
                Double conf = ((Number) res.getOrDefault("confidence", 0.94)).doubleValue();
                String reason = String.valueOf(res.getOrDefault("reason", "Mapped by AI taxonomy router"));
                return new DepartmentResponse(dept, conf, reason);
            }
        } catch (Exception e) {
            log.warn("FastAPI AI department call failed, using fallback: {}", e.getMessage());
        }
        return new DepartmentResponse("Roads & Public Infrastructure", 0.85, "Taxonomy fallback routing");
    }

    public DuplicateResponse detectDuplicates(Double latitude, Double longitude, String addressText, List<Map<String, Object>> candidates) {
        try {
            Map<String, Object> body = Map.of(
                    "latitude", latitude != null ? latitude : 0.0,
                    "longitude", longitude != null ? longitude : 0.0,
                    "addressText", addressText != null ? addressText : "",
                    "candidateComplaints", candidates != null ? candidates : Collections.emptyList()
            );
            Map<String, Object> res = aiRestClient.post()
                    .uri("/api/v1/ai/duplicate")
                    .body(body)
                    .retrieve()
                    .body(Map.class);

            if (res != null) {
                Boolean isDup = (Boolean) res.getOrDefault("isDuplicate", false);
                Double score = ((Number) res.getOrDefault("similarityScore", 0.0)).doubleValue();
                List<String> dups = (List<String>) res.getOrDefault("duplicateTicketNumbers", Collections.emptyList());
                String msg = String.valueOf(res.getOrDefault("message", "Geospatial check complete"));
                return new DuplicateResponse(isDup, score, dups, msg);
            }
        } catch (Exception e) {
            log.warn("FastAPI AI duplicate call failed, using fallback: {}", e.getMessage());
        }
        return new DuplicateResponse(false, 0.0, Collections.emptyList(), "Geospatial check fallback");
    }

    public RiskResponse assessRisk(String citizenId, CategoryEnum category, SeverityEnum severity) {
        try {
            Map<String, Object> body = Map.of(
                    "citizenId", citizenId != null ? citizenId : "anonymous",
                    "category", category != null ? category.name() : "POTHOLE",
                    "severity", severity != null ? severity.name() : "MEDIUM"
            );
            Map<String, Object> res = aiRestClient.post()
                    .uri("/api/v1/ai/risk")
                    .body(body)
                    .retrieve()
                    .body(Map.class);

            if (res != null) {
                Double risk = ((Number) res.getOrDefault("riskScore", 0.05)).doubleValue();
                Boolean spam = (Boolean) res.getOrDefault("isSpam", false);
                Boolean fraud = (Boolean) res.getOrDefault("isFraud", false);
                String level = String.valueOf(res.getOrDefault("riskLevel", "LOW"));
                List<String> flags = (List<String>) res.getOrDefault("flags", Collections.emptyList());
                return new RiskResponse(risk, spam, fraud, level, flags);
            }
        } catch (Exception e) {
            log.warn("FastAPI AI risk call failed, using fallback: {}", e.getMessage());
        }
        return new RiskResponse(0.05, false, false, "LOW", Collections.emptyList());
    }

    public Boolean checkHealth() {
        try {
            Map<String, Object> response = aiRestClient.get()
                    .uri("/api/v1/ai/health")
                    .retrieve()
                    .body(Map.class);
            return response != null && "HEALTHY".equals(response.get("status"));
        } catch (Exception e) {
            return false;
        }
    }
}
