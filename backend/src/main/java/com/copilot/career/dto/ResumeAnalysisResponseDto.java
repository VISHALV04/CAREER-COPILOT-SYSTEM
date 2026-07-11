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
public class ResumeAnalysisResponseDto {
    private Long id;
    private String resumeName;
    private Integer atsScore;
    private List<String> strengths;
    private List<String> missingSkills;
    private List<String> improvementSuggestions;
    private LocalDateTime createdAt;
}
