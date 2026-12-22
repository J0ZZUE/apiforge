package com.apiforge.gateway;

import com.apiforge.gateway.config.GatewayProperties;
import com.apiforge.shared.security.SsrfGuard;
import java.util.Set;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
@EnableConfigurationProperties(GatewayProperties.class)
public class GatewayApplication {

    public static void main(String[] args) {
        SpringApplication.run(GatewayApplication.class, args);
    }

    @Bean
    public SsrfGuard ssrfGuard(GatewayProperties properties) {
        Set<String> allowlist = properties.allowDemoUpstream() ? Set.of("upstream-demo") : Set.of();
        return new SsrfGuard(allowlist);
    }
}
