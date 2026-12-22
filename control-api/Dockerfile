FROM eclipse-temurin:25-jdk-alpine AS build
WORKDIR /workspace
COPY mvnw pom.xml ./
COPY .mvn .mvn
COPY shared-kernel shared-kernel
COPY control-api control-api
COPY gateway gateway
COPY telemetry-worker telemetry-worker
RUN chmod +x mvnw && ./mvnw -B -pl control-api -am -DskipTests package

FROM eclipse-temurin:25-jre-alpine
RUN addgroup -g 10001 -S apiforge && adduser -u 10001 -S apiforge -G apiforge
USER 10001:10001
WORKDIR /app
COPY --from=build /workspace/control-api/target/*.jar app.jar
EXPOSE 8081
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://localhost:8081/actuator/health/readiness || exit 1
ENTRYPOINT ["java", "-jar", "app.jar"]
