package com.apiforge.gateway.filter;

import com.apiforge.gateway.cache.GatewayCacheService;
import com.apiforge.gateway.config.GatewayProperties;
import com.apiforge.shared.security.SecretRedactor;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.data.redis.connection.stream.RecordId;
import org.springframework.data.redis.connection.stream.StreamRecords;
import org.springframework.data.redis.core.ReactiveStringRedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

/**
 * Filter 6: redacts secrets and asynchronously emits telemetry events to Valkey Streams.
 */
@Component
public class TelemetryEmitterFilter implements GlobalFilter, Ordered {

    private static final Logger log = LoggerFactory.getLogger(TelemetryEmitterFilter.class);

    private final ReactiveStringRedisTemplate redisTemplate;
    private final GatewayProperties properties;

    public TelemetryEmitterFilter(ReactiveStringRedisTemplate redisTemplate, GatewayProperties properties) {
        this.redisTemplate = redisTemplate;
        this.properties = properties;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        long startNanos = System.nanoTime();
        return chain.filter(exchange).doFinally(signal -> {
            long latencyMs = Math.max(0L, (System.nanoTime() - startNanos) / 1_000_000L);
            GatewayCacheService.CachedRoute route = exchange.getAttribute(RouteResolutionFilter.ATTR_ROUTE);
            if (route == null) {
                return;
            }
            GatewayCacheService.CachedApiKey apiKey = exchange.getAttribute(ApiKeyAuthFilter.ATTR_API_KEY);
            int statusCode = exchange.getResponse().getStatusCode() != null
                ? exchange.getResponse().getStatusCode().value()
                : 0;
            String requestId = exchange.getResponse().getHeaders().getFirst(RequestIdFilter.HEADER_REQUEST_ID);

            Map<String, String> fields = new LinkedHashMap<>();
            fields.put("id", UUID.randomUUID().toString());
            fields.put("organizationId", route.organizationId().toString());
            fields.put("serviceId", route.serviceId().toString());
            fields.put("apiVersionId", route.apiVersionId().toString());
            fields.put("consumerId", apiKey != null ? apiKey.consumerId().toString() : "");
            fields.put("requestId", requestId == null ? "" : requestId);
            fields.put("httpMethod", exchange.getRequest().getMethod().name());
            fields.put("pathPattern", exchange.getRequest().getURI().getPath());
            fields.put("statusCode", String.valueOf(statusCode));
            fields.put("latencyMs", String.valueOf(latencyMs));
            fields.put("recordedAt", Instant.now().toString());

            Map<String, String> sanitized = SecretRedactor.redactHeaders(fields);
            var record = StreamRecords.string(sanitized).withStreamKey(properties.telemetryStream());

            redisTemplate.opsForStream()
                .add(record)
                .map(RecordId::getValue)
                .onErrorResume(ex -> {
                    log.warn("Telemetry emission dropped due to Valkey error: {}", ex.getMessage());
                    return Mono.empty();
                })
                .subscribe();
        });
    }

    @Override
    public int getOrder() {
        return Ordered.LOWEST_PRECEDENCE - 10;
    }
}
