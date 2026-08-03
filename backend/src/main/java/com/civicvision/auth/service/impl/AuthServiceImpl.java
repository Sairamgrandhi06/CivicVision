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
import java.util.List;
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

        // Invalidate previous unverified OTPs for this email so only the latest OTP is active
        List<OtpVerification> previousOtps = otpVerificationRepository.findByEmailAndIsVerifiedFalse(cleanEmail);
        for (OtpVerification prev : previousOtps) {
            prev.setIsVerified(true);
        }
        if (!previousOtps.isEmpty()) {
            otpVerificationRepository.saveAll(previousOtps);
        }

        String otpCode = String.format("%06d", new Random().nextInt(1000000));
        OffsetDateTime expiry = OffsetDateTime.now().plusMinutes(5);

        OtpVerification otp = new OtpVerification(cleanEmail, otpCode, expiry);
        otpVerificationRepository.save(otp);

        log.info("SECURITY TELEMETRY: 6-Digit OTP [{}] generated & saved in DB for email [{}] with 5-minute expiry", otpCode, cleanEmail);
        emailService.sendOtpEmail(cleanEmail, otpCode);
        return otpCode;
    }

    @Override
    @Transactional
    public UserResponse register(RegisterRequest request) {
        String cleanEmail = request.getEmail().trim().toLowerCase();
        String receivedOtp = request.getOtpCode() != null ? request.getOtpCode().trim() : "";

        log.info("OTP VERIFICATION ATTEMPT: Email [{}], Frontend OTP Received: [{}]", cleanEmail, receivedOtp);

        if (userRepository.existsByEmailAndIsDeletedFalse(cleanEmail)) {
            throw new RuntimeException("Email address is already registered");
        }

        if (receivedOtp.isEmpty()) {
            throw new RuntimeException("OTP is required");
        }

        OtpVerification otp = otpVerificationRepository.findTopByEmailAndIsVerifiedFalseOrderByCreatedAtDesc(cleanEmail)
                .orElseThrow(() -> {
                    log.warn("OTP VERIFICATION FAILED: No active OTP record found in DB for Email [{}]", cleanEmail);
                    return new RuntimeException("Invalid OTP");
                });

        String storedOtp = otp.getOtpCode() != null ? otp.getOtpCode().trim() : "";

        log.info("OTP COMPARISON BEFORE VALIDATION -> Email: [{}], Frontend OTP: [{}], DB Stored OTP: [{}] (Created: {}, Expires: {}, Verified: {})",
                cleanEmail, receivedOtp, storedOtp, otp.getCreatedAt(), otp.getExpiresAt(), otp.getIsVerified());

        if (otp.getExpiresAt().isBefore(OffsetDateTime.now())) {
            log.warn("OTP VERIFICATION FAILED: OTP expired for Email [{}] (Expired at: {})", cleanEmail, otp.getExpiresAt());
            throw new RuntimeException("OTP expired. Please resend OTP.");
        }

        if (!storedOtp.equals(receivedOtp)) {
            log.warn("OTP VERIFICATION FAILED: Code mismatch for Email [{}]. Received: [{}], Stored DB: [{}]", cleanEmail, receivedOtp, storedOtp);
            throw new RuntimeException("Invalid OTP");
        }

        otp.setIsVerified(true);
        otpVerificationRepository.save(otp);
        log.info("OTP VERIFICATION SUCCESS: OTP [{}] verified successfully for Email [{}]", receivedOtp, cleanEmail);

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

        // Invalidate previous unverified OTPs for this email
        List<OtpVerification> previousOtps = otpVerificationRepository.findByEmailAndIsVerifiedFalse(cleanEmail);
        for (OtpVerification prev : previousOtps) {
            prev.setIsVerified(true);
        }
        if (!previousOtps.isEmpty()) {
            otpVerificationRepository.saveAll(previousOtps);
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
        String receivedOtp = request.getOtpCode() != null ? request.getOtpCode().trim() : "";

        log.info("RESET PASSWORD VERIFICATION ATTEMPT: Email [{}], Frontend OTP Received: [{}]", cleanEmail, receivedOtp);

        OtpVerification otp = otpVerificationRepository.findTopByEmailAndIsVerifiedFalseOrderByCreatedAtDesc(cleanEmail)
                .orElseThrow(() -> new RuntimeException("Invalid OTP"));

        String storedOtp = otp.getOtpCode() != null ? otp.getOtpCode().trim() : "";

        log.info("RESET PASSWORD OTP COMPARISON -> Email: [{}], Frontend OTP: [{}], DB Stored OTP: [{}]", cleanEmail, receivedOtp, storedOtp);

        if (otp.getExpiresAt().isBefore(OffsetDateTime.now())) {
            throw new RuntimeException("OTP expired. Please resend OTP.");
        }

        if (!storedOtp.equals(receivedOtp)) {
            throw new RuntimeException("Invalid OTP");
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

