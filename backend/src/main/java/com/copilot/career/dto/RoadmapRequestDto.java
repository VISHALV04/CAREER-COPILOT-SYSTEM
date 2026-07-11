package com.copilot.career.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RoadmapRequestDto {
    @NotBlank(message = "Goal description is required")
    private String goal;
}
