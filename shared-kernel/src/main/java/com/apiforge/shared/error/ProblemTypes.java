package com.apiforge.shared.error;

/**
 * Standard RFC 9457 Problem Details type URIs for APIForge.
 */
public final class ProblemTypes {

    public static final String BASE = "https://apiforge.dev/problems/";
    public static final String UNAUTHORIZED = BASE + "unauthorized";
    public static final String FORBIDDEN = BASE + "forbidden";
    public static final String NOT_FOUND = BASE + "not-found";
    public static final String RATE_LIMIT_EXCEEDED = BASE + "rate-limit-exceeded";
    public static final String QUOTA_EXCEEDED = BASE + "quota-exceeded";
    public static final String SSRF_BLOCKED = BASE + "ssrf-blocked";
    public static final String VALIDATION_ERROR = BASE + "validation-error";
    public static final String UPSTREAM_UNAVAILABLE = BASE + "upstream-unavailable";

    private ProblemTypes() {
    }
}
