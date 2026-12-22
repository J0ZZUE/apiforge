package com.apiforge.gateway.ratelimit;

import java.time.Instant;
import java.util.List;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.redis.core.ReactiveStringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

/**
 * Executes the atomic Lua rate-limit and quota script against Valkey 8.
 */
@Component
public class LuaRateLimiter {

    private final ReactiveStringRedisTemplate redisTemplate;
    private final DefaultRedisScript<List> script;

    public LuaRateLimiter(ReactiveStringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
        this.script = new DefaultRedisScript<>();
        this.script.setLocation(new ClassPathResource("lua/rate_limit_and_quota.lua"));
        this.script.setResultType(List.class);
    }

    public Mono<RateLimitDecision> check(
        String subjectKey,
        int limit,
        int windowSeconds,
        long quotaLimit,
        long quotaTtlSeconds
    ) {
        long nowSec = Instant.now().getEpochSecond();
        long currentWindow = nowSec / windowSeconds;
        long previousWindow = currentWindow - 1;
        double progress = (double) (nowSec % windowSeconds) / (double) windowSeconds;

        String currKey = "apiforge:rl:" + subjectKey + ":" + currentWindow;
        String prevKey = "apiforge:rl:" + subjectKey + ":" + previousWindow;
        String quotaKey = "apiforge:quota:" + subjectKey;

        List<String> keys = List.of(currKey, prevKey, quotaKey);
        List<String> args = List.of(
            String.valueOf(limit),
            String.valueOf(windowSeconds),
            String.valueOf(progress),
            String.valueOf(quotaLimit),
            String.valueOf(quotaTtlSeconds)
        );

        return redisTemplate.execute(script, keys, args)
            .next()
            .map(result -> {
                boolean allowed = Long.parseLong(String.valueOf(result.get(0))) == 1L;
                long outLimit = Long.parseLong(String.valueOf(result.get(1)));
                long remaining = Long.parseLong(String.valueOf(result.get(2)));
                long resetSeconds = Long.parseLong(String.valueOf(result.get(3)));
                String reason = String.valueOf(result.get(4));
                return new RateLimitDecision(allowed, outLimit, remaining, resetSeconds, reason);
            });
    }

    public record RateLimitDecision(
        boolean allowed,
        long limit,
        long remaining,
        long resetSeconds,
        String reason
    ) {
    }
}
