package com.civicvision.complaint.repository;

import com.civicvision.complaint.entity.CategoryEnum;
import com.civicvision.complaint.entity.Complaint;
import com.civicvision.complaint.entity.StatusEnum;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, UUID> {
    Page<Complaint> findByCitizenIdAndIsDeletedFalseOrderByCreatedAtDesc(UUID citizenId, Pageable pageable);
    Optional<Complaint> findByIdAndIsDeletedFalse(UUID id);
    Optional<Complaint> findByTicketNumberAndIsDeletedFalse(String ticketNumber);
    List<Complaint> findByAssignedOfficerIdAndIsDeletedFalseOrderByCreatedAtDesc(UUID assignedOfficerId);
    long countByAssignedOfficerIdAndStatusAndIsDeletedFalse(UUID assignedOfficerId, StatusEnum status);
    long countByAssignedOfficerIdAndIsDeletedFalse(UUID assignedOfficerId);

    long countByIsDeletedFalse();
    long countByStatusAndIsDeletedFalse(StatusEnum status);
    long countByCreatedAtAfterAndIsDeletedFalse(OffsetDateTime dateTime);

    Page<Complaint> findByIsDeletedFalseOrderByCreatedAtDesc(Pageable pageable);
    Page<Complaint> findByCategoryAndStatusAndIsDeletedFalseOrderByCreatedAtDesc(CategoryEnum category, StatusEnum status, Pageable pageable);

    // === Analytics Aggregate Queries ===

    /** Category distribution: returns [CategoryEnum, count] pairs */
    @Query("SELECT c.category, COUNT(c) FROM Complaint c WHERE c.isDeleted = false GROUP BY c.category ORDER BY COUNT(c) DESC")
    List<Object[]> countGroupByCategory();

    /** Status distribution: returns [StatusEnum, count] pairs */
    @Query("SELECT c.status, COUNT(c) FROM Complaint c WHERE c.isDeleted = false GROUP BY c.status ORDER BY COUNT(c) DESC")
    List<Object[]> countGroupByStatus();

    /** Priority/severity distribution: returns [SeverityEnum, count] pairs */
    @Query("SELECT c.severity, COUNT(c) FROM Complaint c WHERE c.isDeleted = false GROUP BY c.severity ORDER BY COUNT(c) DESC")
    List<Object[]> countGroupBySeverity();

    /** Monthly trend: returns [year, month, count] for last 12 months */
    @Query(value = "SELECT CAST(EXTRACT(YEAR FROM created_at) AS int) AS yr, CAST(EXTRACT(MONTH FROM created_at) AS int) AS mo, COUNT(*) AS cnt FROM complaints WHERE is_deleted = false AND created_at >= :since GROUP BY yr, mo ORDER BY yr, mo", nativeQuery = true)
    List<Object[]> countMonthlyTrend(@Param("since") OffsetDateTime since);

    /** SLA compliance: count complaints where resolvedAt <= slaDueAt (on-time) */
    @Query("SELECT COUNT(c) FROM Complaint c WHERE c.isDeleted = false AND c.resolvedAt IS NOT NULL AND c.slaDueAt IS NOT NULL AND c.resolvedAt <= c.slaDueAt")
    long countSlaOnTime();

    /** SLA total: count complaints that have both resolvedAt and slaDueAt */
    @Query("SELECT COUNT(c) FROM Complaint c WHERE c.isDeleted = false AND c.resolvedAt IS NOT NULL AND c.slaDueAt IS NOT NULL")
    long countSlaTotal();

    /** Average resolution time in hours for resolved complaints */
    @Query(value = "SELECT COALESCE(AVG(EXTRACT(EPOCH FROM (resolved_at - created_at)) / 3600.0), 0) FROM complaints WHERE is_deleted = false AND resolved_at IS NOT NULL", nativeQuery = true)
    double averageResolutionHours();

    /** GIS: all non-deleted complaints with coordinates for map pins & heatmap */
    @Query(value = "SELECT id, ticket_number, latitude, longitude, category, severity, status, address_text, created_at FROM complaints WHERE is_deleted = false AND latitude IS NOT NULL AND longitude IS NOT NULL ORDER BY created_at DESC", nativeQuery = true)
    List<Object[]> findAllWithCoordinatesNative();

    /** GIS: complaints with coordinates filtered by category */
    @Query(value = "SELECT id, ticket_number, latitude, longitude, category, severity, status, address_text, created_at FROM complaints WHERE is_deleted = false AND latitude IS NOT NULL AND longitude IS NOT NULL AND category = :category ORDER BY created_at DESC", nativeQuery = true)
    List<Object[]> findWithCoordinatesByCategoryNative(@Param("category") String category);

    /** Citizen-specific: count by citizenId and status */
    long countByCitizenIdAndStatusAndIsDeletedFalse(UUID citizenId, StatusEnum status);
    long countByCitizenIdAndIsDeletedFalse(UUID citizenId);

    /** Officer: assigned complaints created today */
    @Query("SELECT COUNT(c) FROM Complaint c WHERE c.assignedOfficerId = :officerId AND c.isDeleted = false AND c.createdAt >= :since")
    long countByAssignedOfficerIdAndCreatedAtAfterAndIsDeletedFalse(@Param("officerId") UUID officerId, @Param("since") OffsetDateTime since);

    /** Top hotspot coordinates: group by rounded lat/lng for heatmap */
    @Query(value = "SELECT ROUND(CAST(latitude AS numeric), 3) AS lat, ROUND(CAST(longitude AS numeric), 3) AS lng, COUNT(*) AS cnt FROM complaints WHERE is_deleted = false AND latitude IS NOT NULL AND longitude IS NOT NULL GROUP BY lat, lng ORDER BY cnt DESC LIMIT 50", nativeQuery = true)
    List<Object[]> findHotspots();

    /** Recent complaints for citizen dashboard activity feed */
    List<Complaint> findTop10ByCitizenIdAndIsDeletedFalseOrderByUpdatedAtDesc(UUID citizenId);
}

