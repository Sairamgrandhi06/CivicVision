package com.civicvision.common.config;

/**
 * Data initializer component for seeding initial system admin, citizen, and officer accounts.
 */
import com.civicvision.auth.entity.User;
import com.civicvision.auth.entity.UserRoleEnum;
import com.civicvision.auth.repository.UserRepository;
import com.civicvision.officer.entity.Officer;
import com.civicvision.officer.repository.OfficerRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.Set;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final OfficerRepository officerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    public DataInitializer(UserRepository userRepository, OfficerRepository officerRepository, PasswordEncoder passwordEncoder, JdbcTemplate jdbcTemplate) {
        this.userRepository = userRepository;
        this.officerRepository = officerRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    @Transactional
    @SuppressWarnings("null")
    public void run(String... args) throws Exception {
        // Drop notification_type constraint if exists
        try {
            jdbcTemplate.execute("ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_notification_type_check");
            log.info("[DB-MIGRATION] Dropped notifications_notification_type_check constraint successfully.");
        } catch (Exception e) {
            log.warn("[DB-MIGRATION] Constraint drop info: {}", e.getMessage());
        }

        // Create Administrator User
        if (!userRepository.existsByEmailAndIsDeletedFalse("admin@civicvision.ai")) {
            User admin = User.builder()
                    .email("admin@civicvision.ai")
                    .passwordHash(passwordEncoder.encode("Admin@123"))
                    .fullName("System Administrator")
                    .phoneNumber("+10000000001")
                    .roles(Set.of(UserRoleEnum.ROLE_ADMIN))
                    .isActive(true)
                    .isDeleted(false)
                    .createdAt(OffsetDateTime.now())
                    .updatedAt(OffsetDateTime.now())
                    .build();
            userRepository.save(admin);
        }

        // Create Citizen User
        if (!userRepository.existsByEmailAndIsDeletedFalse("citizen@civicvision.ai")) {
            User citizen = User.builder()
                    .email("citizen@civicvision.ai")
                    .passwordHash(passwordEncoder.encode("Citizen@123"))
                    .fullName("Jane Citizen")
                    .phoneNumber("+10000000002")
                    .roles(Set.of(UserRoleEnum.ROLE_CITIZEN))
                    .isActive(true)
                    .isDeleted(false)
                    .createdAt(OffsetDateTime.now())
                    .updatedAt(OffsetDateTime.now())
                    .build();
            userRepository.save(citizen);
        }

        // Create Officer User & Profile
        if (!userRepository.existsByEmailAndIsDeletedFalse("officer@civicvision.ai")) {
            User officerUser = User.builder()
                    .email("officer@civicvision.ai")
                    .passwordHash(passwordEncoder.encode("Officer@123"))
                    .fullName("Officer John Doe")
                    .phoneNumber("+10000000003")
                    .roles(Set.of(UserRoleEnum.ROLE_FIELD_OFFICER))
                    .isActive(true)
                    .isDeleted(false)
                    .createdAt(OffsetDateTime.now())
                    .updatedAt(OffsetDateTime.now())
                    .build();
            User savedUser = userRepository.save(officerUser);

            Officer officerProfile = Officer.builder()
                    .user(savedUser)
                    .badgeNumber("OFF-9901")
                    .departmentId(1L)
                    .wardId(1L)
                    .isAvailable(true)
                    .createdAt(OffsetDateTime.now())
                    .build();
            officerRepository.save(officerProfile);
        }
    }
}
