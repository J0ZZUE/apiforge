package com.apiforge.control.openapi;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.Operation;
import io.swagger.v3.oas.models.PathItem;
import io.swagger.v3.parser.OpenAPIV3Parser;
import io.swagger.v3.parser.core.models.ParseOptions;
import io.swagger.v3.parser.core.models.SwaggerParseResult;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Parses and validates OpenAPI 3.0/3.1 specs safely (size limit + no remote $ref) and computes diffs.
 */
public class OpenApiService {

    private static final Pattern REMOTE_REF_PATTERN =
        Pattern.compile("\\$ref[\"']?\\s*:\\s*[\"']?(https?|file)://", Pattern.CASE_INSENSITIVE);

    private final int maxSpecBytes;

    public OpenApiService(int maxSpecBytes) {
        this.maxSpecBytes = maxSpecBytes;
    }

    public ParsedSpec parseAndExtract(String rawContent) {
        if (rawContent == null || rawContent.isBlank()) {
            throw new IllegalArgumentException("OpenAPI specification must not be blank");
        }
        int size = rawContent.getBytes(StandardCharsets.UTF_8).length;
        if (size > maxSpecBytes) {
            throw new IllegalArgumentException("OpenAPI specification exceeds maximum allowed size of " + maxSpecBytes + " bytes");
        }
        if (REMOTE_REF_PATTERN.matcher(rawContent).find()) {
            throw new SecurityException("External remote $ref entries are forbidden in OpenAPI specifications");
        }

        ParseOptions options = new ParseOptions();
        options.setResolve(false);
        SwaggerParseResult result = new OpenAPIV3Parser().readContents(rawContent, null, options);
        OpenAPI openAPI = result.getOpenAPI();
        if (openAPI == null) {
            String message = (result.getMessages() != null && !result.getMessages().isEmpty())
                ? String.join("; ", result.getMessages())
                : "Invalid OpenAPI specification";
            throw new IllegalArgumentException(message);
        }

        List<EndpointDef> endpoints = new ArrayList<>();
        if (openAPI.getPaths() != null) {
            for (Map.Entry<String, PathItem> pathEntry : openAPI.getPaths().entrySet()) {
                String path = pathEntry.getKey();
                for (Map.Entry<PathItem.HttpMethod, Operation> opEntry : pathEntry.getValue().readOperationsMap().entrySet()) {
                    endpoints.add(new EndpointDef(
                        opEntry.getKey().name(),
                        path,
                        opEntry.getValue().getSummary()
                    ));
                }
            }
        }
        return new ParsedSpec(openAPI.getOpenapi(), endpoints);
    }

    public SpecDiff diff(List<EndpointDef> fromEndpoints, List<EndpointDef> toEndpoints) {
        Set<String> fromKeys = new LinkedHashSet<>();
        for (EndpointDef ep : fromEndpoints) {
            fromKeys.add(ep.method() + " " + ep.path());
        }
        Set<String> toKeys = new LinkedHashSet<>();
        for (EndpointDef ep : toEndpoints) {
            toKeys.add(ep.method() + " " + ep.path());
        }

        List<String> added = toKeys.stream().filter(k -> !fromKeys.contains(k)).toList();
        List<String> removed = fromKeys.stream().filter(k -> !toKeys.contains(k)).toList();
        List<String> unchanged = toKeys.stream().filter(fromKeys::contains).toList();
        return new SpecDiff(added, removed, unchanged);
    }

    public record EndpointDef(String method, String path, String summary) {
    }

    public record ParsedSpec(String specVersion, List<EndpointDef> endpoints) {
    }

    public record SpecDiff(List<String> added, List<String> removed, List<String> unchanged) {
    }
}
