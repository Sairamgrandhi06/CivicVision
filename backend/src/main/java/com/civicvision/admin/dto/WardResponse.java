package com.civicvision.admin.dto;

public class WardResponse {
    private Long id;
    private Integer wardNumber;
    private String wardName;

    public WardResponse() {}

    public WardResponse(Long id, Integer wardNumber, String wardName) {
        this.id = id;
        this.wardNumber = wardNumber;
        this.wardName = wardName;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Integer getWardNumber() { return wardNumber; }
    public void setWardNumber(Integer wardNumber) { this.wardNumber = wardNumber; }
    public String getWardName() { return wardName; }
    public void setWardName(String wardName) { this.wardName = wardName; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Long id;
        private Integer wardNumber;
        private String wardName;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder wardNumber(Integer wardNumber) { this.wardNumber = wardNumber; return this; }
        public Builder wardName(String wardName) { this.wardName = wardName; return this; }

        public WardResponse build() {
            return new WardResponse(id, wardNumber, wardName);
        }
    }
}
