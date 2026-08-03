package com.civicvision.ai.entity;

import com.civicvision.complaint.entity.CategoryEnum;
import com.civicvision.complaint.entity.Complaint;
import com.civicvision.complaint.entity.SeverityEnum;
import jakarta.persistence.*;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "prediction_histories")
public class PredictionHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "request_id", nullable = false)
    private UUID requestId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "complaint_id")
    private Complaint complaint;

    @Column(name = "input_type", nullable = false, length = 50)
    private String inputType;

    @Enumerated(EnumType.STRING)
    @Column(name = "detected_category", nullable = false)
    private CategoryEnum detectedCategory;

    @Enumerated(EnumType.STRING)
    @Column(name = "predicted_severity", nullable = false)
    private SeverityEnum predictedSeverity;

    @Column(name = "confidence_score", nullable = false)
    private Double confidenceScore;

    @Column(name = "http_status")
    private Integer httpStatus;

    @Column(name = "failure_reason", length = 500)
    private String failureReason;

    @Column(name = "model_name", length = 100)
    private String modelName;

    @Column(name = "model_version", nullable = false, length = 50)
    private String modelVersion;

    @Column(name = "node_id", length = 100)
    private String nodeId;

    @Column(name = "execution_time_ms", nullable = false)
    private Long executionTimeMs;

    @Column(name = "pii_blur_applied", nullable = false)
    private Boolean piiBlurApplied = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    public PredictionHistory() {}

    public PredictionHistory(UUID id, UUID requestId, Complaint complaint, String inputType,
                             CategoryEnum detectedCategory, SeverityEnum predictedSeverity,
                             Double confidenceScore, Integer httpStatus, String failureReason,
                             String modelName, String modelVersion, String nodeId,
                             Long executionTimeMs, Boolean piiBlurApplied, OffsetDateTime createdAt) {
        this.id = id;
        this.requestId = requestId;
        this.complaint = complaint;
        this.inputType = inputType;
        this.detectedCategory = detectedCategory;
        this.predictedSeverity = predictedSeverity;
        this.confidenceScore = confidenceScore;
        this.httpStatus = httpStatus;
        this.failureReason = failureReason;
        this.modelName = modelName;
        this.modelVersion = modelVersion;
        this.nodeId = nodeId;
        this.executionTimeMs = executionTimeMs;
        this.piiBlurApplied = piiBlurApplied != null ? piiBlurApplied : true;
        this.createdAt = createdAt != null ? createdAt : OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getRequestId() { return requestId; }
    public void setRequestId(UUID requestId) { this.requestId = requestId; }
    public Complaint getComplaint() { return complaint; }
    public void setComplaint(Complaint complaint) { this.complaint = complaint; }
    public String getInputType() { return inputType; }
    public void setInputType(String inputType) { this.inputType = inputType; }
    public CategoryEnum getDetectedCategory() { return detectedCategory; }
    public void setDetectedCategory(CategoryEnum detectedCategory) { this.detectedCategory = detectedCategory; }
    public SeverityEnum getPredictedSeverity() { return predictedSeverity; }
    public void setPredictedSeverity(SeverityEnum predictedSeverity) { this.predictedSeverity = predictedSeverity; }
    public Double getConfidenceScore() { return confidenceScore; }
    public void setConfidenceScore(Double confidenceScore) { this.confidenceScore = confidenceScore; }
    public Integer getHttpStatus() { return httpStatus; }
    public void setHttpStatus(Integer httpStatus) { this.httpStatus = httpStatus; }
    public String getFailureReason() { return failureReason; }
    public void setFailureReason(String failureReason) { this.failureReason = failureReason; }
    public String getModelName() { return modelName; }
    public void setModelName(String modelName) { this.modelName = modelName; }
    public String getModelVersion() { return modelVersion; }
    public void setModelVersion(String modelVersion) { this.modelVersion = modelVersion; }
    public String getNodeId() { return nodeId; }
    public void setNodeId(String nodeId) { this.nodeId = nodeId; }
    public Long getExecutionTimeMs() { return executionTimeMs; }
    public void setExecutionTimeMs(Long executionTimeMs) { this.executionTimeMs = executionTimeMs; }
    public Boolean getPiiBlurApplied() { return piiBlurApplied; }
    public void setPiiBlurApplied(Boolean piiBlurApplied) { this.piiBlurApplied = piiBlurApplied; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private UUID id;
        private UUID requestId;
        private Complaint complaint;
        private String inputType;
        private CategoryEnum detectedCategory;
        private SeverityEnum predictedSeverity;
        private Double confidenceScore;
        private Integer httpStatus;
        private String failureReason;
        private String modelName;
        private String modelVersion;
        private String nodeId;
        private Long executionTimeMs;
        private Boolean piiBlurApplied = true;
        private OffsetDateTime createdAt = OffsetDateTime.now();

        public Builder id(UUID id) { this.id = id; return this; }
        public Builder requestId(UUID requestId) { this.requestId = requestId; return this; }
        public Builder complaint(Complaint complaint) { this.complaint = complaint; return this; }
        public Builder inputType(String inputType) { this.inputType = inputType; return this; }
        public Builder detectedCategory(CategoryEnum detectedCategory) { this.detectedCategory = detectedCategory; return this; }
        public Builder predictedSeverity(SeverityEnum predictedSeverity) { this.predictedSeverity = predictedSeverity; return this; }
        public Builder confidenceScore(Double confidenceScore) { this.confidenceScore = confidenceScore; return this; }
        public Builder httpStatus(Integer httpStatus) { this.httpStatus = httpStatus; return this; }
        public Builder failureReason(String failureReason) { this.failureReason = failureReason; return this; }
        public Builder modelName(String modelName) { this.modelName = modelName; return this; }
        public Builder modelVersion(String modelVersion) { this.modelVersion = modelVersion; return this; }
        public Builder nodeId(String nodeId) { this.nodeId = nodeId; return this; }
        public Builder executionTimeMs(Long executionTimeMs) { this.executionTimeMs = executionTimeMs; return this; }
        public Builder piiBlurApplied(Boolean piiBlurApplied) { this.piiBlurApplied = piiBlurApplied; return this; }
        public Builder createdAt(OffsetDateTime createdAt) { this.createdAt = createdAt; return this; }

        public PredictionHistory build() {
            return new PredictionHistory(id, requestId, complaint, inputType, detectedCategory,
                    predictedSeverity, confidenceScore, httpStatus, failureReason, modelName,
                    modelVersion, nodeId, executionTimeMs, piiBlurApplied, createdAt);
        }
    }
}
