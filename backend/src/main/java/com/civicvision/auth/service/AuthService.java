package com.civicvision.auth.service;

import com.civicvision.auth.dto.ForgotPasswordRequest;
import com.civicvision.auth.dto.LoginRequest;
import com.civicvision.auth.dto.LoginResponse;
import com.civicvision.auth.dto.RegisterRequest;
import com.civicvision.auth.dto.UserResponse;

public interface AuthService {
    LoginResponse login(LoginRequest request);
    String sendRegistrationOtp(String email);
    UserResponse register(RegisterRequest request);
    UserResponse getCurrentUser(String email);
    String sendForgotPasswordOtp(String email);
    void resetPassword(ForgotPasswordRequest request);
}

