package com.civicvision.location.repository;

import com.civicvision.location.entity.SavedLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SavedLocationRepository extends JpaRepository<SavedLocation, UUID> {

    List<SavedLocation> findByUserIdOrderByCreatedAtDesc(UUID userId);

    Optional<SavedLocation> findByIdAndUserId(UUID id, UUID userId);
}
