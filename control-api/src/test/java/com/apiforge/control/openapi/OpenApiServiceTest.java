package com.apiforge.control.openapi;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.Test;

class OpenApiServiceTest {

    private final OpenApiService service = new OpenApiService(2 * 1024 * 1024);

    @Test
    void parsesValidOpenApiAndComputesDiff() {
        String specV1 = """
            openapi: 3.0.3
            info:
              title: Orders API
              version: 1.0.0
            paths:
              /orders:
                get:
                  summary: List orders
            """;
        String specV2 = """
            openapi: 3.0.3
            info:
              title: Orders API
              version: 2.0.0
            paths:
              /orders:
                get:
                  summary: List orders
                post:
                  summary: Create order
            """;

        OpenApiService.ParsedSpec v1 = service.parseAndExtract(specV1);
        OpenApiService.ParsedSpec v2 = service.parseAndExtract(specV2);
        OpenApiService.SpecDiff diff = service.diff(v1.endpoints(), v2.endpoints());

        assertEquals(1, v1.endpoints().size());
        assertEquals(List.of("POST /orders"), diff.added());
        assertEquals(List.of(), diff.removed());
        assertEquals(List.of("GET /orders"), diff.unchanged());
    }

    @Test
    void rejectsOversizedSpec() {
        OpenApiService tiny = new OpenApiService(32);
        assertThrows(IllegalArgumentException.class, () -> tiny.parseAndExtract("x".repeat(64)));
    }

    @Test
    void rejectsRemoteRef() {
        String malicious = """
            openapi: 3.0.3
            info:
              title: Evil
              version: 1.0.0
            paths:
              /x:
                $ref: "http://evil.local/secret.yaml"
            """;
        assertThrows(SecurityException.class, () -> service.parseAndExtract(malicious));
    }
}
