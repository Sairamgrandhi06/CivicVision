package com.civicvision.admin.dto;

import com.civicvision.auth.entity.DepartmentCodeEnum;

public class DepartmentResponse {
    private Long id;
    private DepartmentCodeEnum code;
    private String name;
    private String description;
    private String contactEmail;

    public DepartmentResponse() {}

    public DepartmentResponse(Long id, DepartmentCodeEnum code, String name, String description, String contactEmail) {
        this.id = id;
        this.code = code;
        this.name = name;
        this.description = description;
        this.contactEmail = contactEmail;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public DepartmentCodeEnum getCode() { return code; }
    public void setCode(DepartmentCodeEnum code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Long id;
        private DepartmentCodeEnum code;
        private String name;
        private String description;
        private String contactEmail;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder code(DepartmentCodeEnum code) { this.code = code; return this; }
        public Builder name(String name) { this.name = name; return this; }
        public Builder description(String description) { this.description = description; return this; }
        public Builder contactEmail(String contactEmail) { this.contactEmail = contactEmail; return this; }

        public DepartmentResponse build() {
            return new DepartmentResponse(id, code, name, description, contactEmail);
        }
    }
}
