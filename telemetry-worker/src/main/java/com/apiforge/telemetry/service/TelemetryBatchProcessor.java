package com.apiforge.telemetry.service;

import com.apiforge.shared.security.SecretRedactor;
import com.apiforge.telemetry.model.TelemetryEvent;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Classifies telemetry events into request_metric and gateway_error batches,
 * scrubbing potential secrets from error messages and routing repeated failures to DLQ.
 */
public class TelemetryBatchProcessor {

    private static final Pattern SECRET_INLINE =
        Pattern.compile("(?i)(bearer\\s+|af_live_[a-z0-9_]+|password=)([^\\s,;\"']+)", Pattern.CASE_INSENSITIVE);

    private final int maxRetries;

    public TelemetryBatchProcessor(int maxRetries) {
        this.maxRetries = Math.max(1, maxRetries);
    }

    public ProcessedBatch classify(List<TelemetryEvent> events) {
        List<TelemetryEvent> metrics = new ArrayList<>();
        List<TelemetryEvent> errors = new ArrayList<>();
        for (TelemetryEvent event : events) {
            metrics.add(event);
            if (event.isError()) {
                errors.add(sanitizeError(event));
            }
        }
        return new ProcessedBatch(metrics, errors);
    }

    public boolean shouldRouteToDlq(int attemptNumber) {
        return attemptNumber >= maxRetries;
    }

    public TelemetryEvent sanitizeError(TelemetryEvent event) {
        String safeMessage = event.errorMessage() == null
            ? null
            : SECRET_INLINE.matcher(event.errorMessage()).replaceAll(SecretRedactor.REDACTED);
        return new TelemetryEvent(
            event.id(),
            event.organizationId(),
            event.serviceId(),
            event.apiVersionId(),
            event.consumerId(),
            event.requestId(),
            event.httpMethod(),
            event.pathPattern(),
            event.statusCode(),
            event.latencyMs(),
            event.gatewayOverheadMs(),
            event.errorType(),
            safeMessage,
            event.recordedAt()
        );
    }

    public record ProcessedBatch(List<TelemetryEvent> metrics, List<TelemetryEvent> errors) {
    }
}
