package com.apiforge.control.tenant;

import com.apiforge.shared.tenant.TenantContext;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Sets PostgreSQL session setting app.current_org_id for Row-Level Security enforcement.
 */
@Component
public class TenantRlsHelper {

    private final JdbcTemplate jdbcTemplate;

    public TenantRlsHelper(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public UUID requireCurrentOrgId() {
        return TenantContext.getOrganizationId()
            .orElseThrow(() -> new IllegalStateException("Missing tenant organization context"));
    }

    public void applyCurrentTenant() {
        UUID orgId = requireCurrentOrgId();
        jdbcTemplate.queryForObject(
            "SELECT set_config('app.current_org_id', ?, true)",
            String.class,
            orgId.toString()
        );
    }
}
