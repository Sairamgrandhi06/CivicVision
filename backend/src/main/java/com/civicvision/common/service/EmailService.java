package com.civicvision.common.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    public void sendOtpEmail(String toEmail, String otpCode) {
        log.info("PREPARING EMAIL: Sending 6-Digit OTP [{}] to [{}]", otpCode, toEmail);

        if (mailSender != null && fromEmail != null && !fromEmail.isBlank()) {
            try {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setFrom(fromEmail);
                message.setTo(toEmail);
                message.setSubject("CivicVision AI - Your 6-Digit Verification OTP");
                message.setText("Dear Citizen,\n\n" +
                        "Your 6-Digit Verification OTP Code is: " + otpCode + "\n\n" +
                        "This OTP is valid for 5 minutes.\n" +
                        "If you did not request this OTP, please ignore this email.\n\n" +
                        "Regards,\n" +
                        "CivicVision AI Team");

                mailSender.send(message);
                log.info("EMAIL DISPATCH SUCCESS: Real 6-Digit OTP email sent via Gmail SMTP to [{}]", toEmail);
                return;
            } catch (Exception e) {
                log.error("GMAIL DISPATCH NOTICE: Could not send real email via SMTP: {}. (OTP generated and saved in DB: [{}])", e.getMessage(), otpCode);
            }
        } else {
            log.warn("GMAIL DISPATCH NOTICE: JavaMailSender/fromEmail not configured. OTP generated: [{}] for [{}]", otpCode, toEmail);
        }
    }
}
