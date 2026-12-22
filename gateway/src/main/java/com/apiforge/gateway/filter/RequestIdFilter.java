package com.apiforge.gateway.filter;

import java.util.UUID;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

/**
 * Filter 1: ensures every request and response carries a correlation X-Request-Id header.
 */
@Component
public class RequestIdFilter implements GlobalFilter, Ordered {

    public static final String HEADER_REQUEST_ID = "X-Request-Id";

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String existing = exchange.getRequest().getHeaders().getFirst(HEADER_REQUEST_ID);
        String requestId = (existing == null || existing.isBlank()) ? UUID.randomUUID().toString() : existing.trim();

        ServerHttpRequest mutatedRequest = exchange.getRequest()
            .mutate()
            .header(HEADER_REQUEST_ID, requestId)
            .build();

        exchange.getResponse().getHeaders().set(HEADER_REQUEST_ID, requestId);

        return chain.filter(exchange.mutate().request(mutatedRequest).build());
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE;
    }
}
