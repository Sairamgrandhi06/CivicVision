package com.civicvision.auth.repository;

import com.civicvision.auth.entity.OtpVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface OtpVerificationRepository extends JpaRepository<OtpVerification, UUID> {
    Optional<OtpVerification> findTopByEmailAndIsVerifiedFalseOrderByCreatedAtDesc(String email);
    List<OtpVerification> findByEmailAndIsVerifiedFalse(String email);
    List<OtpVerification> findByEmail(String email);
}
