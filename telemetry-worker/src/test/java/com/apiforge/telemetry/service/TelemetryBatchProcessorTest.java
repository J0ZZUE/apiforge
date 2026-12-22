package com.apiforge.telemetry.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.apiforge.shared.security.SecretRedactor;
import com.apiforge.telemetry.model.TelemetryEvent;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class TelemetryBatchProcessorTest {

    @Test
    void separatesErrorsRedactsSecretsAndRoutesToDlq() {
        TelemetryBatchProcessor processor = new TelemetryBatchProcessor(3);
        TelemetryEvent ok = new TelemetryEvent(
            UUID.randomUUID(), UUID.randomUUID(), UUID.randomUUID(), UUID.randomUUID(), UUID.randomUUID(),
            "req-1", "GET", "/orders", 200, 12, 2, null, null, Instant.now()
        );
        TelemetryEvent err = new TelemetryEvent(
            UUID.randomUUID(), UUID.randomUUID(), UUID.randomUUID(), UUID.randomUUID(), UUID.randomUUID(),
            "req-2", "POST", "/orders", 500, 80, 3, "UPSTREAM_ERROR",
            "Failed with af_live_deadbeef_secretvalue", Instant.now()
        );

        TelemetryBatchProcessor.ProcessedBatch batch = processor.classify(List.of(ok, err));

        assertEquals(2, batch.metrics().size());
        assertEquals(1, batch.errors().size());
        assertFalse(batch.errors().getFirst().errorMessage().contains("af_live_deadbeef_secretvalue"));
        assertTrue(batch.errors().getFirst().errorMessage().contains(SecretRedactor.REDACTED));
        assertFalse(processor.shouldRouteToDlq(2));
        assertTrue(processor.shouldRouteToDlq(3));
    }
}
