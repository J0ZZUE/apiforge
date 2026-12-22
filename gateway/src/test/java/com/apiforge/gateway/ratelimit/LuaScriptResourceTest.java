package com.apiforge.gateway.ratelimit;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;

class LuaScriptResourceTest {

    @Test
    void luaScriptContainsRateLimitAndQuotaGuards() throws Exception {
        ClassPathResource resource = new ClassPathResource("lua/rate_limit_and_quota.lua");
        assertTrue(resource.exists());
        String script = resource.getContentAsString(StandardCharsets.UTF_8);
        assertTrue(script.contains("RATE_LIMIT_EXCEEDED"));
        assertTrue(script.contains("QUOTA_EXCEEDED"));
    }
}
