package com.copilot.career.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class InterviewStartDto {
    @NotBlank(message = "Job role is required")
    private String jobRole;
}
