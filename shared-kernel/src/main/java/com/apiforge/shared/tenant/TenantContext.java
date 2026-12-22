package com.apiforge.shared.tenant;

import java.util.Optional;
import java.util.UUID;

/**
 * Holds the active organization ID for the current request scope.
 */
public final class TenantContext {

    private static final ThreadLocal<UUID> CURRENT_ORG_ID = new ThreadLocal<>();

    private TenantContext() {
    }

    public static void setOrganizationId(UUID organizationId) {
        if (organizationId == null) {
            CURRENT_ORG_ID.remove();
            return;
        }
        CURRENT_ORG_ID.set(organizationId);
    }

    public static Optional<UUID> getOrganizationId() {
        return Optional.ofNullable(CURRENT_ORG_ID.get());
    }

    public static void clear() {
        CURRENT_ORG_ID.remove();
    }
}
