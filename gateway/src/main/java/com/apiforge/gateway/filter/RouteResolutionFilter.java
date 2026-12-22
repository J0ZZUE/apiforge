package com.apiforge.gateway.filter;

import com.apiforge.gateway.cache.GatewayCacheService;
import com.apiforge.shared.error.ProblemTypes;
import java.util.Optional;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

/**
 * Filter 2: resolves /gw/{orgSlug}/{serviceSlug}/{versionTag}/... against L1 cache.
 */
@Component
public class RouteResolutionFilter implements GlobalFilter, Ordered {

    public static final String ATTR_ROUTE = "apiforge.route";

    private final GatewayCacheService cacheService;

    public RouteResolutionFilter(GatewayCacheService cacheService) {
        this.cacheService = cacheService;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest().getURI().getPath();
        if (!path.startsWith("/gw/")) {
            return chain.filter(exchange);
        }

        String[] parts = path.split("/");
        if (parts.length < 5) {
            return ProblemResponseWriter.write(
                exchange, HttpStatus.NOT_FOUND, ProblemTypes.NOT_FOUND, "Route Not Found",
                "Expected path format: /gw/{org}/{service}/{version}/..."
            );
        }

        String routeKey = parts[2] + ":" + parts[3] + ":" + parts[4];
        Optional<GatewayCacheService.CachedRoute> routeOpt = cacheService.getRoute(routeKey);
        if (routeOpt.isEmpty()) {
            return ProblemResponseWriter.write(
                exchange, HttpStatus.NOT_FOUND, ProblemTypes.NOT_FOUND, "Route Not Found",
                "No published API route matched " + routeKey
            );
        }

        GatewayCacheService.CachedRoute route = routeOpt.get();
        if ("DRAFT".equalsIgnoreCase(route.lifecycle()) || "RETIRED".equalsIgnoreCase(route.lifecycle())) {
            HttpStatus status = "RETIRED".equalsIgnoreCase(route.lifecycle()) ? HttpStatus.GONE : HttpStatus.NOT_FOUND;
            return ProblemResponseWriter.write(
                exchange, status, ProblemTypes.NOT_FOUND, "API Version Unavailable",
                "API version " + route.versionTag() + " is " + route.lifecycle()
            );
        }

        exchange.getAttributes().put(ATTR_ROUTE, route);
        return chain.filter(exchange);
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE + 10;
    }
}
