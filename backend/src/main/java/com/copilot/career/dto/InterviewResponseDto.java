package com.copilot.career.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterviewResponseDto {
    private Long id;
    private String jobRole;
    private Integer overallScore;
    private String overallFeedback;
    private List<QuestionEvaluationDto> evaluations;
    private LocalDateTime createdAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class QuestionEvaluationDto {
        private String question;
        private String userAnswer;
        private Integer score;
        private String correctAnswer;
        private String feedback;
    }
}
