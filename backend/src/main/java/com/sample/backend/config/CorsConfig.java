package com.sample.backend.config;

import org.springframework.context.annotation.Configuration;

/**
 * CORS is centrally configured via SecurityConfig#corsConfigurationSource()
 * using the environment-driven property relieflink.cors.allowed-origins (FRONTEND_URL).
 */
@Configuration
public class CorsConfig {
}
