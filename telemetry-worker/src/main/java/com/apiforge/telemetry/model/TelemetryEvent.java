package com.apiforge.telemetry.model;

import java.time.Instant;
import java.util.UUID;

public record TelemetryEvent(
    UUID id,
    UUID organizationId,
    UUID serviceId,
    UUID apiVersionId,
    UUID consumerId,
    String requestId,
    String httpMethod,
    String pathPattern,
    int statusCode,
    int latencyMs,
    int gatewayOverheadMs,
    String errorType,
    String errorMessage,
    Instant recordedAt
) {
    public boolean isError() {
        return statusCode >= 400;
    }
}
