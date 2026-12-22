package com.apiforge.shared.security;

import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Redacts sensitive HTTP headers and payload keys before logging or persisting telemetry.
 */
public final class SecretRedactor {

    public static final String REDACTED = "[REDACTED]";

    private static final Set<String> SENSITIVE_HEADERS = Set.of(
        "authorization",
        "proxy-authorization",
        "x-api-key",
        "api-key",
        "cookie",
        "set-cookie",
        "x-auth-token"
    );

    private static final Set<String> SENSITIVE_KEYS = Set.of(
        "password",
        "passwd",
        "secret",
        "clientsecret",
        "client_secret",
        "token",
        "accesstoken",
        "access_token",
        "refreshtoken",
        "refresh_token",
        "apikey",
        "api_key",
        "privatekey",
        "private_key"
    );

    private SecretRedactor() {
    }

    public static boolean isSensitiveHeader(String name) {
        if (name == null) {
            return false;
        }
        return SENSITIVE_HEADERS.contains(name.trim().toLowerCase(Locale.ROOT));
    }

    public static boolean isSensitiveKey(String key) {
        if (key == null) {
            return false;
        }
        return SENSITIVE_KEYS.contains(key.trim().toLowerCase(Locale.ROOT));
    }

    public static Map<String, String> redactHeaders(Map<String, String> headers) {
        Map<String, String> sanitized = new LinkedHashMap<>();
        if (headers == null) {
            return sanitized;
        }
        for (Map.Entry<String, String> entry : headers.entrySet()) {
            String key = entry.getKey();
            sanitized.put(key, isSensitiveHeader(key) ? REDACTED : entry.getValue());
        }
        return sanitized;
    }

    public static Map<String, Object> redactMap(Map<String, Object> payload) {
        Map<String, Object> sanitized = new LinkedHashMap<>();
        if (payload == null) {
            return sanitized;
        }
        for (Map.Entry<String, Object> entry : payload.entrySet()) {
            String key = entry.getKey();
            Object value = entry.getValue();
            if (isSensitiveKey(key)) {
                sanitized.put(key, REDACTED);
            } else if (value instanceof Map<?, ?> nested) {
                @SuppressWarnings("unchecked")
                Map<String, Object> nestedMap = (Map<String, Object>) nested;
                sanitized.put(key, redactMap(nestedMap));
            } else {
                sanitized.put(key, value);
            }
        }
        return sanitized;
    }
}
