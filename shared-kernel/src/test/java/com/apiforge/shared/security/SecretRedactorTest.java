package com.apiforge.shared.security;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Map;
import org.junit.jupiter.api.Test;

class SecretRedactorTest {

    @Test
    void redactsSensitiveHeadersCaseInsensitively() {
        Map<String, String> headers = Map.of(
            "Authorization", "Bearer super-secret",
            "x-api-key", "af_live_abc_123",
            "Cookie", "session=xyz",
            "Content-Type", "application/json"
        );

        Map<String, String> result = SecretRedactor.redactHeaders(headers);

        assertEquals(SecretRedactor.REDACTED, result.get("Authorization"));
        assertEquals(SecretRedactor.REDACTED, result.get("x-api-key"));
        assertEquals(SecretRedactor.REDACTED, result.get("Cookie"));
        assertEquals("application/json", result.get("Content-Type"));
    }

    @Test
    void redactsSensitiveKeysRecursively() {
        Map<String, Object> payload = Map.of(
            "username", "alice",
            "password", "p@ssword",
            "nested", Map.of(
                "api_key", "af_live_123",
                "status", "ok"
            )
        );

        Map<String, Object> result = SecretRedactor.redactMap(payload);

        assertEquals("alice", result.get("username"));
        assertEquals(SecretRedactor.REDACTED, result.get("password"));
        @SuppressWarnings("unchecked")
        Map<String, Object> nested = (Map<String, Object>) result.get("nested");
        assertEquals(SecretRedactor.REDACTED, nested.get("api_key"));
        assertEquals("ok", nested.get("status"));
    }
}
