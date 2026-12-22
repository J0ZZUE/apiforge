package com.apiforge.gateway.filter;

import com.apiforge.gateway.cache.GatewayCacheService;
import com.apiforge.shared.error.ProblemTypes;
import com.apiforge.shared.security.SsrfGuard;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

/**
 * Filter 5: enforces Anti-SSRF policy before forwarding traffic to the upstream URL.
 */
@Component
public class SsrfGuardFilter implements GlobalFilter, Ordered {

    private final SsrfGuard ssrfGuard;

    public SsrfGuardFilter(SsrfGuard ssrfGuard) {
        this.ssrfGuard = ssrfGuard;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        GatewayCacheService.CachedRoute route = exchange.getAttribute(RouteResolutionFilter.ATTR_ROUTE);
        if (route == null) {
            return chain.filter(exchange);
        }

        try {
            ssrfGuard.validateUpstreamUrl(route.upstreamUrl());
        } catch (SecurityException | IllegalArgumentException ex) {
            return ProblemResponseWriter.write(
                exchange, HttpStatus.FORBIDDEN, ProblemTypes.SSRF_BLOCKED, "Upstream Blocked",
                ex.getMessage()
            );
        }

        return chain.filter(exchange);
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE + 40;
    }
}
