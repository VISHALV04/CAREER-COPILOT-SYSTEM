package com.copilot.career.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardSummaryDto {
    private Long userId;
    private String username;
    private Long totalInterviews;
    private Double averageInterviewScore;
    private Integer latestInterviewScore;
    private Long totalResumes;
    private Integer latestAtsScore;
    private Long totalRoadmaps;
    private List<String> weakTopics;
    private List<InterviewResponseDto> recentInterviews;
    private List<ResumeAnalysisResponseDto> recentResumes;
    private List<RoadmapResponseDto> recentRoadmaps;
}
