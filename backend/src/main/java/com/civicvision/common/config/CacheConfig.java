package com.civicvision.common.config;

import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Cache configuration.
 * Uses simple in-memory ConcurrentMapCacheManager so the app starts without Redis.
 * When Redis is available and spring.cache.type=redis, Spring Boot will use Redis automatically.
 */
@Configuration
@EnableCaching
public class CacheConfig {

    @Bean
    public CacheManager cacheManager() {
        // Named caches used across the application
        return new ConcurrentMapCacheManager(
                "analytics_telemetry",
                "analytics_charts",
                "analytics_monthly",
                "analytics_gis",
                "ai_predictions"
        );
    }
}
