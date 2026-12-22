package com.apiforge.gateway.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "apiforge.gateway")
public record GatewayProperties(
    String apiKeyHmacSecret,
    boolean allowDemoUpstream,
    long l1TtlSeconds,
    String telemetryStream,
    long telemetryMaxLen,
    String invalidationChannel
) {
    public GatewayProperties {
        if (apiKeyHmacSecret == null || apiKeyHmacSecret.isBlank()) {
            apiKeyHmacSecret = "local-dev-hmac-secret-change-in-production";
        }
        if (l1TtlSeconds <= 0) {
            l1TtlSeconds = 30;
        }
        if (telemetryStream == null || telemetryStream.isBlank()) {
            telemetryStream = "apiforge:telemetry:stream";
        }
        if (telemetryMaxLen <= 0) {
            telemetryMaxLen = 100_000L;
        }
        if (invalidationChannel == null || invalidationChannel.isBlank()) {
            invalidationChannel = "apiforge:events:invalidation";
        }
    }
}
