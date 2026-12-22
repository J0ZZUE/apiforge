package com.apiforge.control.audit;

import com.apiforge.shared.security.SecretRedactor;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

/**
 * Records sensitive operations with mandatory secret redaction.
 */
@Service
public class AuditService {

    private static final Logger log = LoggerFactory.getLogger(AuditService.class);
    private final JdbcTemplate jdbcTemplate;

    public AuditService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public void record(
        UUID organizationId,
        UUID actorUserId,
        String action,
        String resourceType,
        String resourceId,
        String requestId,
        Map<String, Object> metadata
    ) {
        Map<String, Object> safeMetadata = SecretRedactor.redactMap(metadata);
        log.info("audit action={} resourceType={} resourceId={} requestId={} meta={}",
            action, resourceType, resourceId, requestId, safeMetadata);
        jdbcTemplate.update(
            """
            INSERT INTO audit_log (id, organization_id, actor_user_id, action, resource_type, resource_id, request_id)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            UUID.randomUUID(),
            organizationId,
            actorUserId,
            action,
            resourceType,
            resourceId,
            requestId
        );
    }
}
