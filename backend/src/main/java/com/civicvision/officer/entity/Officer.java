package com.civicvision.officer.entity;

import com.civicvision.auth.entity.User;
import jakarta.persistence.*;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "officers")
public class Officer {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "department_id")
    private Long departmentId;

    @Column(name = "ward_id")
    private Long wardId;

    @Column(name = "badge_number", nullable = false, unique = true, length = 100)
    private String badgeNumber;

    @Column(name = "is_available", nullable = false)
    private Boolean isAvailable = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    public Officer() {}

    public Officer(UUID id, User user, Long departmentId, Long wardId, String badgeNumber, Boolean isAvailable, OffsetDateTime createdAt) {
        this.id = id;
        this.user = user;
        this.departmentId = departmentId;
        this.wardId = wardId;
        this.badgeNumber = badgeNumber;
        this.isAvailable = isAvailable != null ? isAvailable : true;
        this.createdAt = createdAt != null ? createdAt : OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
    public Long getWardId() { return wardId; }
    public void setWardId(Long wardId) { this.wardId = wardId; }
    public String getBadgeNumber() { return badgeNumber; }
    public void setBadgeNumber(String badgeNumber) { this.badgeNumber = badgeNumber; }
    public Boolean getIsAvailable() { return isAvailable; }
    public void setIsAvailable(Boolean isAvailable) { this.isAvailable = isAvailable; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private UUID id;
        private User user;
        private Long departmentId;
        private Long wardId;
        private String badgeNumber;
        private Boolean isAvailable = true;
        private OffsetDateTime createdAt = OffsetDateTime.now();

        public Builder id(UUID id) { this.id = id; return this; }
        public Builder user(User user) { this.user = user; return this; }
        public Builder departmentId(Long departmentId) { this.departmentId = departmentId; return this; }
        public Builder wardId(Long wardId) { this.wardId = wardId; return this; }
        public Builder badgeNumber(String badgeNumber) { this.badgeNumber = badgeNumber; return this; }
        public Builder isAvailable(Boolean isAvailable) { this.isAvailable = isAvailable; return this; }
        public Builder createdAt(OffsetDateTime createdAt) { this.createdAt = createdAt; return this; }

        public Officer build() {
            return new Officer(id, user, departmentId, wardId, badgeNumber, isAvailable, createdAt);
        }
    }
}
