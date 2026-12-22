package com.apiforge.control.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory/reusable refresh-token family rotation logic for reuse detection.
 */
public class RefreshTokenManager {

    private final SecureRandom random = new SecureRandom();
    private final Map<String, TokenRecord> store = new ConcurrentHashMap<>();

    public String issue(UUID userId, UUID orgId, UUID familyId, long ttlSeconds) {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        String hash = sha256(raw);
        store.put(hash, new TokenRecord(userId, orgId, familyId, Instant.now().plusSeconds(ttlSeconds), false));
        return raw;
    }

    public RotationResult rotate(String rawToken, long ttlSeconds) {
        String hash = sha256(rawToken);
        TokenRecord current = store.get(hash);
        if (current == null || current.expiresAt().isBefore(Instant.now())) {
            throw new SecurityException("Invalid or expired refresh token");
        }
        if (current.revoked()) {
            revokeFamily(current.familyId());
            throw new SecurityException("Refresh token reuse detected; session family revoked");
        }
        store.put(hash, current.withRevoked(true));
        String next = issue(current.userId(), current.orgId(), current.familyId(), ttlSeconds);
        return new RotationResult(current.userId(), current.orgId(), current.familyId(), next);
    }

    public void revokeFamily(UUID familyId) {
        store.replaceAll((k, v) -> v.familyId().equals(familyId) ? v.withRevoked(true) : v);
    }

    public boolean isFamilyActive(UUID familyId) {
        return store.values().stream().anyMatch(v -> v.familyId().equals(familyId) && !v.revoked());
    }

    public static String sha256(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(input.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }

    public record TokenRecord(UUID userId, UUID orgId, UUID familyId, Instant expiresAt, boolean revoked) {
        TokenRecord withRevoked(boolean value) {
            return new TokenRecord(userId, orgId, familyId, expiresAt, value);
        }
    }

    public record RotationResult(UUID userId, UUID orgId, UUID familyId, String newRefreshToken) {
    }
}
