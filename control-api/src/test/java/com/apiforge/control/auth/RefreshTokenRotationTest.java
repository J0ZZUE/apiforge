package com.apiforge.control.auth;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.UUID;
import org.junit.jupiter.api.Test;

class RefreshTokenRotationTest {

    @Test
    void rotatesTokenAndRevokesWholeFamilyOnReuse() {
        RefreshTokenManager manager = new RefreshTokenManager();
        UUID userId = UUID.randomUUID();
        UUID orgId = UUID.randomUUID();
        UUID familyId = UUID.randomUUID();

        String first = manager.issue(userId, orgId, familyId, 3600);
        RefreshTokenManager.RotationResult rotated = manager.rotate(first, 3600);

        assertNotEquals(first, rotated.newRefreshToken());
        assertTrue(manager.isFamilyActive(familyId));

        assertThrows(SecurityException.class, () -> manager.rotate(first, 3600));
        assertFalse(manager.isFamilyActive(familyId));
    }
}
