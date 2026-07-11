package com.copilot.career.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;
import java.util.List;

@Data
public class InterviewSubmitDto {

    @NotBlank(message = "Job role is required")
    private String jobRole;

    @NotEmpty(message = "Answers list cannot be empty")
    private List<AnswerDto> answers;

    @Data
    public static class AnswerDto {
        @NotBlank(message = "Question is required")
        private String question;
        
        @NotBlank(message = "User answer is required")
        private String userAnswer;
    }
}
