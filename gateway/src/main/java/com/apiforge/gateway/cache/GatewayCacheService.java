package com.apiforge.gateway.cache;

import com.apiforge.gateway.config.GatewayProperties;
import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;

/**
 * L1 in-process cache for routes, API keys, and policies, invalidated via Valkey Pub/Sub.
 */
@Service
public class GatewayCacheService {

    private final Cache<String, CachedRoute> routes;
    private final Cache<String, CachedApiKey> apiKeys;
    private final Cache<String, CachedPolicy> policies;

    public GatewayCacheService(GatewayProperties properties) {
        Duration ttl = Duration.ofSeconds(properties.l1TtlSeconds());
        this.routes = Caffeine.newBuilder().expireAfterWrite(ttl).maximumSize(10_000).build();
        this.apiKeys = Caffeine.newBuilder().expireAfterWrite(ttl).maximumSize(10_000).build();
        this.policies = Caffeine.newBuilder().expireAfterWrite(ttl).maximumSize(10_000).build();
    }

    public void putRoute(String routeKey, CachedRoute route) {
        routes.put(routeKey, route);
    }

    public Optional<CachedRoute> getRoute(String routeKey) {
        return Optional.ofNullable(routes.getIfPresent(routeKey));
    }

    public void evictRoute(String routeKey) {
        routes.invalidate(routeKey);
    }

    public void putApiKey(String prefix, CachedApiKey apiKey) {
        apiKeys.put(prefix, apiKey);
    }

    public Optional<CachedApiKey> getApiKey(String prefix) {
        return Optional.ofNullable(apiKeys.getIfPresent(prefix));
    }

    public void evictKey(String prefix) {
        apiKeys.invalidate(prefix);
    }

    public void putPolicy(String policyId, CachedPolicy policy) {
        policies.put(policyId, policy);
    }

    public Optional<CachedPolicy> getPolicy(String policyId) {
        return Optional.ofNullable(policies.getIfPresent(policyId));
    }

    public void evictPolicy(String policyId) {
        policies.invalidate(policyId);
    }

    public void evictAll() {
        routes.invalidateAll();
        apiKeys.invalidateAll();
        policies.invalidateAll();
    }

    public record CachedRoute(
        UUID organizationId,
        UUID serviceId,
        UUID apiVersionId,
        String orgSlug,
        String serviceSlug,
        String versionTag,
        String upstreamUrl,
        String lifecycle,
        String requiredScope
    ) {
    }

    public record CachedApiKey(
        UUID organizationId,
        UUID consumerId,
        String prefix,
        String keyHash,
        Set<String> scopes,
        String status,
        Instant expiresAt,
        String rateLimitPolicyId,
        String quotaPolicyId
    ) {
    }

    public record CachedPolicy(
        String id,
        int requestsPerWindow,
        int windowSeconds,
        long quotaMaxRequests,
        long quotaTtlSeconds
    ) {
    }
}
