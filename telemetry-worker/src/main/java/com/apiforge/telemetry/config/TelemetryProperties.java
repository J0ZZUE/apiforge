package com.apiforge.telemetry.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "apiforge.telemetry")
public record TelemetryProperties(
    String streamKey,
    String dlqKey,
    String consumerGroup,
    int batchSize,
    int maxRetries
) {
    public TelemetryProperties {
        if (streamKey == null || streamKey.isBlank()) {
            streamKey = "apiforge:telemetry:stream";
        }
        if (dlqKey == null || dlqKey.isBlank()) {
            dlqKey = "apiforge:telemetry:dlq";
        }
        if (consumerGroup == null || consumerGroup.isBlank()) {
            consumerGroup = "apiforge-telemetry-workers";
        }
        if (batchSize <= 0) {
            batchSize = 500;
        }
        if (maxRetries <= 0) {
            maxRetries = 3;
        }
    }
}
