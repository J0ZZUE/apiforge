package com.apiforge.telemetry;

import com.apiforge.telemetry.config.TelemetryProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(TelemetryProperties.class)
public class TelemetryWorkerApplication {

    public static void main(String[] args) {
        SpringApplication.run(TelemetryWorkerApplication.class, args);
    }
}
