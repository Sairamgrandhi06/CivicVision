package com.civicvision.auth.mapper;

import com.civicvision.auth.dto.UserResponse;
import com.civicvision.auth.entity.User;
import org.springframework.stereotype.Component;

@Component
public class AuthMapper {
    public UserResponse toUserResponse(User user) {
        if (user == null) return null;
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phoneNumber(user.getPhoneNumber())
                .roles(user.getRoles())
                .build();
    }
}
