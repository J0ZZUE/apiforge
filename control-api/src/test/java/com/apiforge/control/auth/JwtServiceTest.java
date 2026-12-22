package com.apiforge.control.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.apiforge.control.config.ControlProperties;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class JwtServiceTest {

    @Test
    void issuesAndVerifiesRs256AccessToken() {
        ControlProperties props = new ControlProperties("secret", false, 2097152, 900, 604800);
        JwtService jwtService = new JwtService(props);
        UUID userId = UUID.randomUUID();
        UUID orgId = UUID.randomUUID();

        String token = jwtService.issueAccessToken(userId, "admin@apiforge.dev", orgId, "ORG_OWNER");
        JwtService.VerifiedPrincipal principal = jwtService.verifyAccessToken(token);

        assertEquals(userId, principal.userId());
        assertEquals(orgId, principal.orgId());
        assertEquals("ORG_OWNER", principal.role());
        assertNotNull(jwtService.publicJwks().get("keys"));
    }

    @Test
    void rejectsTamperedToken() {
        ControlProperties props = new ControlProperties("secret", false, 2097152, 900, 604800);
        JwtService jwtService = new JwtService(props);
        String token = jwtService.issueAccessToken(UUID.randomUUID(), "a@b.dev", UUID.randomUUID(), "VIEWER");
        assertThrows(SecurityException.class, () -> jwtService.verifyAccessToken(token + "x"));
    }
}
