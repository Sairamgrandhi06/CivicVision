package com.civicvision.auth.controller;

import com.civicvision.auth.dto.ForgotPasswordRequest;
import com.civicvision.auth.dto.LoginRequest;
import com.civicvision.auth.dto.LoginResponse;
import com.civicvision.auth.dto.RegisterRequest;
import com.civicvision.auth.dto.UserResponse;
import com.civicvision.auth.service.AuthService;
import com.civicvision.common.dto.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Authentication successful", response));
    }

    @PostMapping({"/send-registration-otp", "/register/send-otp"})
    public ResponseEntity<ApiResponse<String>> sendOtp(@RequestParam String email) {
        String otp = authService.sendRegistrationOtp(email);
        return ResponseEntity.ok(ApiResponse.success("6-Digit OTP sent successfully to " + email, otp));
    }

    @PostMapping({"/verify-registration-otp", "/register"})
    public ResponseEntity<ApiResponse<UserResponse>> register(@Valid @RequestBody RegisterRequest request) {
        UserResponse response = authService.register(request);
        return ResponseEntity.ok(ApiResponse.success("User registered successfully", response));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> getCurrentUser(Authentication authentication) {
        UserResponse response = authService.getCurrentUser(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Current user profile retrieved", response));
    }

    @PostMapping({"/send-reset-otp", "/forgot-password/send-otp"})
    public ResponseEntity<ApiResponse<String>> sendForgotPasswordOtp(@RequestParam String email) {
        String otp = authService.sendForgotPasswordOtp(email);
        return ResponseEntity.ok(ApiResponse.success("6-Digit OTP sent successfully to " + email, otp));
    }

    @PostMapping({"/reset-password", "/forgot-password/reset"})
    public ResponseEntity<ApiResponse<String>> resetPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(ApiResponse.success("Password has been reset successfully", null));
    }
}

