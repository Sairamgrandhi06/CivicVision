package com.civicvision.ai.mapper;

import com.civicvision.ai.client.FastApiRestClient.ClassificationResponse;
import com.civicvision.ai.entity.PredictionHistory;
import org.springframework.stereotype.Component;

@Component
public class AiMapper {
    public ClassificationResponse toClassificationResponse(PredictionHistory history) {
        if (history == null) return null;
        return new ClassificationResponse(
                history.getDetectedCategory(),
                history.getPredictedSeverity(),
                history.getConfidenceScore(),
                history.getPiiBlurApplied(),
                history.getModelVersion()
        );
    }
}
