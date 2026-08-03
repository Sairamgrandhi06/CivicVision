package com.civicvision.auth.dto;

import com.civicvision.auth.entity.UserRoleEnum;

import java.util.Set;
import java.util.UUID;

public class UserResponse {
    private UUID id;
    private String email;
    private String fullName;
    private String phoneNumber;
    private Set<UserRoleEnum> roles;

    public UserResponse() {}

    public UserResponse(UUID id, String email, String fullName, String phoneNumber, Set<UserRoleEnum> roles) {
        this.id = id;
        this.email = email;
        this.fullName = fullName;
        this.phoneNumber = phoneNumber;
        this.roles = roles;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
    public Set<UserRoleEnum> getRoles() { return roles; }
    public void setRoles(Set<UserRoleEnum> roles) { this.roles = roles; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private UUID id;
        private String email;
        private String fullName;
        private String phoneNumber;
        private Set<UserRoleEnum> roles;

        public Builder id(UUID id) { this.id = id; return this; }
        public Builder email(String email) { this.email = email; return this; }
        public Builder fullName(String fullName) { this.fullName = fullName; return this; }
        public Builder phoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; return this; }
        public Builder roles(Set<UserRoleEnum> roles) { this.roles = roles; return this; }

        public UserResponse build() {
            return new UserResponse(id, email, fullName, phoneNumber, roles);
        }
    }
}
