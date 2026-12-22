package com.apiforge.gateway.cache;

import static org.junit.jupiter.api.Assertions.assertTrue;

import com.apiforge.gateway.config.GatewayProperties;
import java.time.Instant;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class GatewayCacheServiceTest {

    @Test
    void storesAndImmediatelyEvictsKeysAndRoutes() {
        GatewayCacheService cache = new GatewayCacheService(
            new GatewayProperties("secret", false, 30, null, 0, null)
        );
        GatewayCacheService.CachedRoute route = new GatewayCacheService.CachedRoute(
            UUID.randomUUID(), UUID.randomUUID(), UUID.randomUUID(),
            "acme", "orders", "v1", "https://api.example.com", "PUBLISHED", "orders:read"
        );
        GatewayCacheService.CachedApiKey key = new GatewayCacheService.CachedApiKey(
            route.organizationId(), UUID.randomUUID(), "abcd1234", "hash",
            Set.of("orders:read"), "ACTIVE", Instant.now().plusSeconds(3600), null, null
        );

        cache.putRoute("acme:orders:v1", route);
        cache.putApiKey("abcd1234", key);
        assertTrue(cache.getRoute("acme:orders:v1").isPresent());
        assertTrue(cache.getApiKey("abcd1234").isPresent());

        cache.evictKey("abcd1234");
        cache.evictRoute("acme:orders:v1");
        assertTrue(cache.getApiKey("abcd1234").isEmpty());
        assertTrue(cache.getRoute("acme:orders:v1").isEmpty());
    }
}
