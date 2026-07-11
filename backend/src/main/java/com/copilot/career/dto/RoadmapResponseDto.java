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
public class RoadmapResponseDto {
    private Long id;
    private String goal;
    private String duration;
    private List<MilestoneDto> milestones;
    private LocalDateTime createdAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MilestoneDto {
        private String title;
        private List<String> topics;
        private List<String> tasks;
        private List<String> resources;
    }
}
