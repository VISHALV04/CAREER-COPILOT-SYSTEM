package com.copilot.career.controller;

import com.copilot.career.dto.RoadmapRequestDto;
import com.copilot.career.dto.RoadmapResponseDto;
import com.copilot.career.service.RoadmapService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/roadmaps")
public class RoadmapController {

    @Autowired
    private RoadmapService roadmapService;

    @PostMapping("/generate")
    public ResponseEntity<RoadmapResponseDto> generateRoadmap(@Valid @RequestBody RoadmapRequestDto requestDto) {
        RoadmapResponseDto response = roadmapService.generateRoadmap(requestDto.getGoal());
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<RoadmapResponseDto>> getRoadmaps() {
        List<RoadmapResponseDto> roadmaps = roadmapService.getRoadmaps();
        return ResponseEntity.ok(roadmaps);
    }
}
