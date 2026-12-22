package com.apiforge.control.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "apiforge")
public record ControlProperties(
    String apiKeyHmacSecret,
    boolean allowDemoUpstream,
    int maxOpenApiBytes,
    long accessTokenTtlSeconds,
    long refreshTokenTtlSeconds
) {
    public ControlProperties {
        if (apiKeyHmacSecret == null || apiKeyHmacSecret.isBlank()) {
            apiKeyHmacSecret = "local-dev-hmac-secret-change-in-production";
        }
        if (maxOpenApiBytes <= 0) {
            maxOpenApiBytes = 2 * 1024 * 1024;
        }
        if (accessTokenTtlSeconds <= 0) {
            accessTokenTtlSeconds = 900;
        }
        if (refreshTokenTtlSeconds <= 0) {
            refreshTokenTtlSeconds = 604800;
        }
    }
}
