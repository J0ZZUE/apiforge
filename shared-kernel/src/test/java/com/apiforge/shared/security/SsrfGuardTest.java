package com.apiforge.shared.security;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Set;
import org.junit.jupiter.api.Test;

class SsrfGuardTest {

    private final SsrfGuard guard = new SsrfGuard();

    @Test
    void blocksLoopbackAndCloudMetadata() {
        assertThrows(SecurityException.class, () -> guard.validateUpstreamUrl("http://127.0.0.1:8080/api"));
        assertThrows(SecurityException.class, () -> guard.validateUpstreamUrl("http://localhost:8080/api"));
        assertThrows(SecurityException.class, () -> guard.validateUpstreamUrl("http://169.254.169.254/latest/meta-data"));
        assertThrows(SecurityException.class, () -> guard.validateUpstreamUrl("http://[::1]:8080/api"));
    }

    @Test
    void blocksRfc1918PrivateRanges() {
        assertThrows(SecurityException.class, () -> guard.validateUpstreamUrl("http://10.0.0.5/internal"));
        assertThrows(SecurityException.class, () -> guard.validateUpstreamUrl("http://172.16.10.2/internal"));
        assertThrows(SecurityException.class, () -> guard.validateUpstreamUrl("http://192.168.1.10/internal"));
    }

    @Test
    void rejectsNonHttpSchemes() {
        assertThrows(IllegalArgumentException.class, () -> guard.validateUpstreamUrl("file:///etc/passwd"));
        assertThrows(IllegalArgumentException.class, () -> guard.validateUpstreamUrl("gopher://127.0.0.1:70/1"));
    }

    @Test
    void allowsExplicitDemoAllowlistHost() {
        SsrfGuard demoGuard = new SsrfGuard(Set.of("upstream-demo"));
        assertDoesNotThrow(() -> demoGuard.validateUpstreamUrl("http://upstream-demo:8080/v1/health"));
    }
}
