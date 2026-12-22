package com.apiforge.gateway.filter;

import java.nio.charset.StandardCharsets;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

final class ProblemResponseWriter {

    private ProblemResponseWriter() {
    }

    static Mono<Void> write(ServerWebExchange exchange, HttpStatus status, String type, String title, String detail) {
        exchange.getResponse().setStatusCode(status);
        exchange.getResponse().getHeaders().setContentType(MediaType.APPLICATION_PROBLEM_JSON);
        String requestId = exchange.getResponse().getHeaders().getFirst(RequestIdFilter.HEADER_REQUEST_ID);
        String body = "{\"type\":\"" + type + "\",\"title\":\"" + title + "\",\"status\":" + status.value()
            + ",\"detail\":\"" + escapeJson(detail) + "\",\"requestId\":\"" + escapeJson(requestId == null ? "" : requestId) + "\"}";
        DataBuffer buffer = exchange.getResponse().bufferFactory().wrap(body.getBytes(StandardCharsets.UTF_8));
        return exchange.getResponse().writeWith(Mono.just(buffer));
    }

    private static String escapeJson(String value) {
        return value.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
