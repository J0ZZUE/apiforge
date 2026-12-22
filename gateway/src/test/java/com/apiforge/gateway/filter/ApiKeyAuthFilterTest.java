package com.apiforge.gateway.filter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.apiforge.gateway.cache.GatewayCacheService;
import java.time.Instant;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class ApiKeyAuthFilterTest {

    @Test
    void extractsPrefixAndVerifiesActiveKey() {
        String secret = "test-secret";
        String raw = "af_live_a1b2c3d4_supersecretvalue";
        String hash = ApiKeyAuthFilter.hmacSha256(raw, secret);

        assertEquals("a1b2c3d4", ApiKeyAuthFilter.extractPrefix(raw).orElseThrow());
        assertTrue(ApiKeyAuthFilter.extractPrefix("invalid-key").isEmpty());

        GatewayCacheService.CachedApiKey active = new GatewayCacheService.CachedApiKey(
            UUID.randomUUID(), UUID.randomUUID(), "a1b2c3d4", hash,
            Set.of("read"), "ACTIVE", Instant.now().plusSeconds(60), null, null
        );
        GatewayCacheService.CachedApiKey revoked = new GatewayCacheService.CachedApiKey(
            UUID.randomUUID(), UUID.randomUUID(), "a1b2c3d4", hash,
            Set.of("read"), "REVOKED", Instant.now().plusSeconds(60), null, null
        );

        assertTrue(ApiKeyAuthFilter.verifyKey(raw, active, secret));
        assertFalse(ApiKeyAuthFilter.verifyKey(raw, revoked, secret));
    }
}
