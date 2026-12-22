package com.apiforge.gateway.filter;

import com.apiforge.gateway.cache.GatewayCacheService;
import com.apiforge.gateway.ratelimit.LuaRateLimiter;
import com.apiforge.shared.error.ProblemTypes;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

/**
 * Filter 4: enforces distributed rate limits and quotas using Valkey Lua scripts.
 * Fail-closed (503) if Valkey is unreachable for a protected route.
 */
@Component
public class RateLimitAndQuotaFilter implements GlobalFilter, Ordered {

    private final LuaRateLimiter rateLimiter;
    private final GatewayCacheService cacheService;

    public RateLimitAndQuotaFilter(LuaRateLimiter rateLimiter, GatewayCacheService cacheService) {
        this.rateLimiter = rateLimiter;
        this.cacheService = cacheService;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        GatewayCacheService.CachedApiKey apiKey = exchange.getAttribute(ApiKeyAuthFilter.ATTR_API_KEY);
        if (apiKey == null) {
            return chain.filter(exchange);
        }

        GatewayCacheService.CachedPolicy policy = (apiKey.rateLimitPolicyId() != null)
            ? cacheService.getPolicy(apiKey.rateLimitPolicyId()).orElse(defaultPolicy())
            : defaultPolicy();

        String subjectKey = apiKey.organizationId() + ":" + apiKey.prefix();

        return rateLimiter.check(
                subjectKey,
                policy.requestsPerWindow(),
                policy.windowSeconds(),
                policy.quotaMaxRequests(),
                policy.quotaTtlSeconds()
            )
            .flatMap(decision -> {
                var headers = exchange.getResponse().getHeaders();
                headers.set("X-RateLimit-Limit", String.valueOf(decision.limit()));
                headers.set("X-RateLimit-Remaining", String.valueOf(decision.remaining()));
                headers.set("X-RateLimit-Reset", String.valueOf(decision.resetSeconds()));

                if (!decision.allowed()) {
                    headers.set("Retry-After", String.valueOf(decision.resetSeconds()));
                    String type = "QUOTA_EXCEEDED".equals(decision.reason())
                        ? ProblemTypes.QUOTA_EXCEEDED
                        : ProblemTypes.RATE_LIMIT_EXCEEDED;
                    return ProblemResponseWriter.write(
                        exchange, HttpStatus.TOO_MANY_REQUESTS, type, "Too Many Requests",
                        "Limit exceeded: " + decision.reason()
                    );
                }
                return chain.filter(exchange);
            })
            .onErrorResume(ex -> ProblemResponseWriter.write(
                exchange, HttpStatus.SERVICE_UNAVAILABLE, ProblemTypes.UPSTREAM_UNAVAILABLE,
                "Rate Limit Service Unavailable", "Unable to verify rate limit state"
            ));
    }

    private GatewayCacheService.CachedPolicy defaultPolicy() {
        return new GatewayCacheService.CachedPolicy("default", 60, 60, 0L, 86400L);
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE + 30;
    }
}
