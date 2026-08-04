package com.civicvision.common.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class DatabaseConstraintFixer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DatabaseConstraintFixer.class);
    private final JdbcTemplate jdbcTemplate;

    public DatabaseConstraintFixer(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) {
        try {
            log.info("Checking and updating PostgreSQL complaints_category_check constraint...");
            jdbcTemplate.execute("ALTER TABLE complaints DROP CONSTRAINT IF EXISTS complaints_category_check;");
            jdbcTemplate.execute("ALTER TABLE complaints ADD CONSTRAINT complaints_category_check CHECK (category IN ('POTHOLE', 'GARBAGE_ACCUMULATION', 'BROKEN_STREETLIGHT', 'WATER_LEAKAGE', 'OPEN_DRAIN', 'ROAD_DAMAGE', 'GARBAGE', 'STREET_LIGHT', 'DRAINAGE', 'ILLEGAL_DUMPING', 'OTHER'));");
            log.info("PostgreSQL complaints_category_check constraint updated successfully.");
        } catch (Exception e) {
            log.warn("Could not update complaints_category_check constraint automatically: {}", e.getMessage());
        }
    }
}
