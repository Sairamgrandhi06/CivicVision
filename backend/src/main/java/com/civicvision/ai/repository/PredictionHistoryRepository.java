package com.civicvision.ai.repository;

import com.civicvision.ai.entity.PredictionHistory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface PredictionHistoryRepository extends JpaRepository<PredictionHistory, UUID> {
    Page<PredictionHistory> findByComplaintIdOrderByCreatedAtDesc(UUID complaintId, Pageable pageable);
}
