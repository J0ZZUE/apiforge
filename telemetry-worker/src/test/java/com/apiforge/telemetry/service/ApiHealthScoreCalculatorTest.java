package com.apiforge.telemetry.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class ApiHealthScoreCalculatorTest {

    @Test
    void calculatesWeightedScoreAndGrades() {
        ApiHealthScoreCalculator.HealthScore scoreA = ApiHealthScoreCalculator.calculate(95, 92, 90);
        assertEquals(92, scoreA.overall());
        assertEquals("A", scoreA.grade());

        assertEquals("B", ApiHealthScoreCalculator.toGrade(82));
        assertEquals("C", ApiHealthScoreCalculator.toGrade(75));
        assertEquals("D", ApiHealthScoreCalculator.toGrade(65));
        assertEquals("F", ApiHealthScoreCalculator.toGrade(40));
        assertEquals(100, ApiHealthScoreCalculator.calculate(120, 120, 120).overall());
    }
}
