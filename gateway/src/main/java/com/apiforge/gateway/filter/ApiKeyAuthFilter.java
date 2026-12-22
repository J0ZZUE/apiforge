package com.apiforge.gateway.filter;

import com.apiforge.gateway.cache.GatewayCacheService;
import com.apiforge.gateway.config.GatewayProperties;
import com.apiforge.shared.error.ProblemTypes;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Optional;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

/**
 * Filter 3: authenticates API keys (af_live_<prefix>_<secret>) with constant-time HMAC-SHA256 verification.
 */
@Component
public class ApiKeyAuthFilter implements GlobalFilter, Ordered {

    public static final String ATTR_API_KEY = "apiforge.apiKey";
    public static final String HEADER_API_KEY = "X-API-Key";

    private final GatewayCacheService cacheService;
    private final String hmacSecret;

    public ApiKeyAuthFilter(GatewayCacheService cacheService, GatewayProperties properties) {
        this.cacheService = cacheService;
        this.hmacSecret = properties.apiKeyHmacSecret();
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        GatewayCacheService.CachedRoute route = exchange.getAttribute(RouteResolutionFilter.ATTR_ROUTE);
        if (route == null) {
            return chain.filter(exchange);
        }

        String rawKey = extractApiKey(exchange.getRequest().getHeaders());
        Optional<String> prefixOpt = extractPrefix(rawKey);
        if (prefixOpt.isEmpty()) {
            return ProblemResponseWriter.write(
                exchange, HttpStatus.UNAUTHORIZED, ProblemTypes.UNAUTHORIZED, "Unauthorized",
                "Missing or malformed API key"
            );
        }

        Optional<GatewayCacheService.CachedApiKey> cachedOpt = cacheService.getApiKey(prefixOpt.get());
        if (cachedOpt.isEmpty()) {
            return ProblemResponseWriter.write(
                exchange, HttpStatus.UNAUTHORIZED, ProblemTypes.UNAUTHORIZED, "Unauthorized",
                "Invalid or revoked API key"
            );
        }

        GatewayCacheService.CachedApiKey cached = cachedOpt.get();
        if (!verifyKey(rawKey, cached, hmacSecret)) {
            return ProblemResponseWriter.write(
                exchange, HttpStatus.UNAUTHORIZED, ProblemTypes.UNAUTHORIZED, "Unauthorized",
                "Invalid, expired, or revoked API key"
            );
        }

        if (!cached.organizationId().equals(route.organizationId())) {
            return ProblemResponseWriter.write(
                exchange, HttpStatus.FORBIDDEN, ProblemTypes.FORBIDDEN, "Forbidden",
                "API key does not belong to target organization"
            );
        }

        if (route.requiredScope() != null && !route.requiredScope().isBlank()
            && !cached.scopes().contains(route.requiredScope())) {
            return ProblemResponseWriter.write(
                exchange, HttpStatus.FORBIDDEN, ProblemTypes.FORBIDDEN, "Forbidden",
                "API key lacks required scope: " + route.requiredScope()
            );
        }

        exchange.getAttributes().put(ATTR_API_KEY, cached);
        return chain.filter(exchange);
    }

    public static Optional<String> extractPrefix(String rawKey) {
        if (rawKey == null || !rawKey.startsWith("af_live_")) {
            return Optional.empty();
        }
        String[] parts = rawKey.split("_", 4);
        if (parts.length != 4 || parts[2].isBlank() || parts[3].isBlank()) {
            return Optional.empty();
        }
        return Optional.of(parts[2]);
    }

    public static boolean verifyKey(String rawKey, GatewayCacheService.CachedApiKey cached, String hmacSecret) {
        if (!"ACTIVE".equalsIgnoreCase(cached.status())) {
            return false;
        }
        if (cached.expiresAt() != null && cached.expiresAt().isBefore(Instant.now())) {
            return false;
        }
        String actualHash = hmacSha256(rawKey, hmacSecret);
        return MessageDigest.isEqual(
            actualHash.getBytes(StandardCharsets.UTF_8),
            cached.keyHash().getBytes(StandardCharsets.UTF_8)
        );
    }

    public static String hmacSha256(String plainKey, String hmacSecret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(hmacSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(plainKey.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new IllegalStateException("HMAC-SHA256 unavailable", ex);
        }
    }

    private String extractApiKey(HttpHeaders headers) {
        String apiKey = headers.getFirst(HEADER_API_KEY);
        if (apiKey != null && !apiKey.isBlank()) {
            return apiKey.trim();
        }
        String auth = headers.getFirst(HttpHeaders.AUTHORIZATION);
        if (auth != null && auth.startsWith("Bearer ")) {
            return auth.substring(7).trim();
        }
        return null;
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE + 20;
    }
}
