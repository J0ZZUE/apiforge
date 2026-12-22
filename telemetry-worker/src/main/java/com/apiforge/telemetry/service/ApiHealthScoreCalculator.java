package com.apiforge.telemetry.service;

/**
 * Deterministic API Health Score (0-100 / A-F): 35% Design + 35% Security + 30% Performance.
 */
public final class ApiHealthScoreCalculator {

    private ApiHealthScoreCalculator() {
    }

    public static HealthScore calculate(int designScore, int securityScore, int performanceScore) {
        int clampedDesign = clamp(designScore);
        int clampedSecurity = clamp(securityScore);
        int clampedPerformance = clamp(performanceScore);

        int overall = (int) Math.round(
            clampedDesign * 0.35 + clampedSecurity * 0.35 + clampedPerformance * 0.30
        );
        return new HealthScore(overall, toGrade(overall), clampedDesign, clampedSecurity, clampedPerformance);
    }

    public static String toGrade(int score) {
        if (score >= 90) {
            return "A";
        }
        if (score >= 80) {
            return "B";
        }
        if (score >= 70) {
            return "C";
        }
        if (score >= 60) {
            return "D";
        }
        return "F";
    }

    private static int clamp(int value) {
        return Math.max(0, Math.min(100, value));
    }

    public record HealthScore(int overall, String grade, int design, int security, int performance) {
    }
}
