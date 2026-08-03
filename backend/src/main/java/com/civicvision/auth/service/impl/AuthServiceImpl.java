package com.civicvision.auth.service.impl;

import com.civicvision.auth.dto.ForgotPasswordRequest;
import com.civicvision.auth.dto.LoginRequest;
import com.civicvision.auth.dto.LoginResponse;
import com.civicvision.auth.dto.RegisterRequest;
import com.civicvision.auth.dto.UserResponse;
import com.civicvision.auth.entity.User;
import com.civicvision.auth.entity.UserRoleEnum;
import com.civicvision.auth.repository.UserRepository;
import com.civicvision.auth.security.JwtService;
import com.civicvision.auth.security.UserPrincipal;
import com.civicvision.auth.service.AuthService;
import com.civicvision.auth.entity.OtpVerification;
import com.civicvision.auth.repository.OtpVerificationRepository;
import com.civicvision.common.service.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.Random;
import java.util.Set;

@Service
public class AuthServiceImpl implements AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthServiceImpl.class);

    private final UserRepository userRepository;
    private final OtpVerificationRepository otpVerificationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;

    public AuthServiceImpl(UserRepository userRepository,
                           OtpVerificationRepository otpVerificationRepository,
                           PasswordEncoder passwordEncoder,
                           JwtService jwtService,
                           AuthenticationManager authenticationManager,
                           EmailService emailService) {
        this.userRepository = userRepository;
        this.otpVerificationRepository = otpVerificationRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.emailService = emailService;
    }

    @Override
    @Transactional
    public LoginResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmailAndIsDeletedFalse(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        UserPrincipal principal = UserPrincipal.create(user);
        String token = jwtService.generateToken(principal);

        UserResponse userResponse = mapToUserResponse(user);

        return LoginResponse.builder()
                .accessToken(token)
                .refreshToken(token)
                .expiresIn(86400000)
                .user(userResponse)
                .build();
    }

    @Override
    @Transactional
    public String sendRegistrationOtp(String email) {
        String cleanEmail = email.trim().toLowerCase();
        if (userRepository.existsByEmailAndIsDeletedFalse(cleanEmail)) {
            throw new RuntimeException("Email address is already registered");
        }

        String otpCode = String.format("%06d", new Random().nextInt(1000000));
        OffsetDateTime expiry = OffsetDateTime.now().plusMinutes(5);

        OtpVerification otp = new OtpVerification(cleanEmail, otpCode, expiry);
        otpVerificationRepository.save(otp);

        log.info("SECURITY TELEMETRY: 6-Digit OTP [{}] generated for email [{}] with 5-minute expiry", otpCode, cleanEmail);
        emailService.sendOtpEmail(cleanEmail, otpCode);
        return otpCode;
    }

    @Override
    @Transactional
    public UserResponse register(RegisterRequest request) {
        String cleanEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailAndIsDeletedFalse(cleanEmail)) {
            throw new RuntimeException("Email address is already registered");
        }

        if (request.getOtpCode() != null && !request.getOtpCode().isBlank()) {
            OtpVerification otp = otpVerificationRepository.findTopByEmailAndIsVerifiedFalseOrderByCreatedAtDesc(cleanEmail)
                    .orElseThrow(() -> new RuntimeException("No OTP verification request found for " + cleanEmail));

            if (otp.getExpiresAt().isBefore(OffsetDateTime.now())) {
                throw new RuntimeException("OTP has expired. Please request a new 6-digit OTP.");
            }

            if (!otp.getOtpCode().equals(request.getOtpCode().trim())) {
                throw new RuntimeException("Invalid 6-digit OTP code entered. Please check and try again.");
            }

            otp.setIsVerified(true);
            otpVerificationRepository.save(otp);
        }

        User user = User.builder()
                .email(cleanEmail)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phoneNumber(request.getPhoneNumber())
                .roles(Set.of(UserRoleEnum.ROLE_CITIZEN))
                .isActive(true)
                .isDeleted(false)
                .build();

        @SuppressWarnings("null")
        User saved = userRepository.save(user);
        return mapToUserResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(String email) {
        User user = userRepository.findByEmailAndIsDeletedFalse(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return mapToUserResponse(user);
    }

    @Override
    @Transactional
    public String sendForgotPasswordOtp(String email) {
        String cleanEmail = email.trim().toLowerCase();
        if (!userRepository.existsByEmailAndIsDeletedFalse(cleanEmail)) {
            throw new RuntimeException("No account found with email: " + cleanEmail);
        }

        String otpCode = String.format("%06d", new Random().nextInt(1000000));
        OffsetDateTime expiry = OffsetDateTime.now().plusMinutes(5);

        OtpVerification otp = new OtpVerification(cleanEmail, otpCode, expiry);
        otpVerificationRepository.save(otp);

        log.info("SECURITY TELEMETRY: Forgot-Password OTP [{}] generated for email [{}] with 5-minute expiry", otpCode, cleanEmail);
        emailService.sendOtpEmail(cleanEmail, otpCode);
        return otpCode;
    }

    @Override
    @Transactional
    public void resetPassword(ForgotPasswordRequest request) {
        String cleanEmail = request.getEmail().trim().toLowerCase();

        OtpVerification otp = otpVerificationRepository.findTopByEmailAndIsVerifiedFalseOrderByCreatedAtDesc(cleanEmail)
                .orElseThrow(() -> new RuntimeException("No OTP verification request found for " + cleanEmail));

        if (otp.getExpiresAt().isBefore(OffsetDateTime.now())) {
            throw new RuntimeException("OTP has expired. Please request a new 6-digit OTP.");
        }

        if (!otp.getOtpCode().equals(request.getOtpCode().trim())) {
            throw new RuntimeException("Invalid 6-digit OTP code entered. Please check and try again.");
        }

        otp.setIsVerified(true);
        otpVerificationRepository.save(otp);

        User user = userRepository.findByEmailAndIsDeletedFalse(cleanEmail)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + cleanEmail));

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        log.info("SECURITY TELEMETRY: Password reset successful for email [{}]", cleanEmail);
    }

    private UserResponse mapToUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phoneNumber(user.getPhoneNumber())
                .roles(user.getRoles())
                .build();
    }
}

