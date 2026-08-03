package com.civicvision.admin.entity;

import jakarta.persistence.*;

import java.time.OffsetDateTime;

@Entity
@Table(name = "wards")
public class Ward {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ward_number", nullable = false, unique = true)
    private Integer wardNumber;

    @Column(name = "ward_name", nullable = false)
    private String wardName;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    public Ward() {}

    public Ward(Long id, Integer wardNumber, String wardName, OffsetDateTime createdAt) {
        this.id = id;
        this.wardNumber = wardNumber;
        this.wardName = wardName;
        this.createdAt = createdAt != null ? createdAt : OffsetDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Integer getWardNumber() { return wardNumber; }
    public void setWardNumber(Integer wardNumber) { this.wardNumber = wardNumber; }
    public String getWardName() { return wardName; }
    public void setWardName(String wardName) { this.wardName = wardName; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Long id;
        private Integer wardNumber;
        private String wardName;
        private OffsetDateTime createdAt = OffsetDateTime.now();

        public Builder id(Long id) { this.id = id; return this; }
        public Builder wardNumber(Integer wardNumber) { this.wardNumber = wardNumber; return this; }
        public Builder wardName(String wardName) { this.wardName = wardName; return this; }
        public Builder createdAt(OffsetDateTime createdAt) { this.createdAt = createdAt; return this; }

        public Ward build() {
            return new Ward(id, wardNumber, wardName, createdAt);
        }
    }
}
