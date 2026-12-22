package com.apiforge.control.events;

import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

/**
 * Publishes cache/key/route invalidation events to Valkey Pub/Sub.
 */
@Component
public class InvalidationPublisher {

    public static final String CHANNEL = "apiforge:events:invalidation";
    private static final Logger log = LoggerFactory.getLogger(InvalidationPublisher.class);

    private final StringRedisTemplate redisTemplate;

    public InvalidationPublisher(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public void publishKeyRevoked(UUID orgId, String keyPrefix) {
        publish("key.revoked", orgId, keyPrefix);
    }

    public void publishRouteChanged(UUID orgId, UUID serviceId) {
        publish("route.changed", orgId, serviceId.toString());
    }

    public void publishPolicyChanged(UUID orgId, UUID policyId) {
        publish("policy.changed", orgId, policyId.toString());
    }

    private void publish(String eventType, UUID orgId, String targetId) {
        String payload = "{\"type\":\"" + eventType + "\",\"orgId\":\"" + orgId + "\",\"target\":\"" + targetId + "\"}";
        try {
            redisTemplate.convertAndSend(CHANNEL, payload);
        } catch (Exception ex) {
            log.warn("Failed to publish invalidation event {} to Valkey: {}", eventType, ex.getMessage());
        }
    }
}
