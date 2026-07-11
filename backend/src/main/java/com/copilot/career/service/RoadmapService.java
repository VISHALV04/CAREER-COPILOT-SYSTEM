package com.copilot.career.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.copilot.career.dto.RoadmapResponseDto;
import com.copilot.career.dto.RoadmapResponseDto.MilestoneDto;
import com.copilot.career.entity.Roadmap;
import com.copilot.career.entity.User;
import com.copilot.career.exception.BadRequestException;
import com.copilot.career.repository.RoadmapRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;

@Service
public class RoadmapService {
    private static final Logger logger = LoggerFactory.getLogger(RoadmapService.class);

    @Autowired
    private RoadmapRepository roadmapRepository;

    @Autowired
    private GeminiService geminiService;

    @Autowired
    private UserService userService;

    @Autowired
    private ObjectMapper objectMapper;

    public RoadmapResponseDto generateRoadmap(String goal) {
        User currentUser = userService.getCurrentUser();

        if (goal == null || goal.trim().isEmpty()) {
            throw new BadRequestException("Goal description cannot be empty");
        }

        String prompt = String.format(
                "You are an expert career transition coach, technical training lead, and curriculum architect. " +
                "Generate a highly specific, customized step-by-step roadmap for a candidate who has this goal: '%s'.\n" +
                "The roadmap should ideally be organized in milestones (e.g. Week 1, Week 2, Week 3, Week 4 or Stage 1, Stage 2...).\n" +
                "Provide a detailed, practical, actionable timeline.\n\n" +
                "Return the response as a single, valid JSON object matching this structure (do NOT include markdown code blocks like ```json):\n" +
                "{\n" +
                "  \"goal\": \"...\",\n" +
                "  \"duration\": \"30 Days (or custom)\",\n" +
                "  \"milestones\": [\n" +
                "    {\n" +
                "      \"title\": \"Stage 1: ...\",\n" +
                "      \"topics\": [\"Topic A\", \"Topic B\"],\n" +
                "      \"tasks\": [\"Implement task 1\", \"Complete module 2\"],\n" +
                "      \"resources\": [\"Website X\", \"Book Y\"]\n" +
                "    }\n" +
                "  ]\n" +
                "}",
                goal
        );

        try {
            String jsonResponse = geminiService.generateJSON(prompt, "roadmap");
            jsonResponse = cleanJsonString(jsonResponse);

            JsonNode rootNode = objectMapper.readTree(jsonResponse);
            String duration = rootNode.path("duration").asText("30 Days");
            JsonNode milestonesNode = rootNode.path("milestones");

            Roadmap roadmap = Roadmap.builder()
                    .user(currentUser)
                    .goal(goal)
                    .roadmapData(rootNode.toString())
                    .build();

            Roadmap saved = roadmapRepository.save(roadmap);
            return mapToDto(saved);
        } catch (Exception e) {
            logger.error("Failed to generate custom roadmap. Returning standard template.", e);
            // Attempt standard fallback
            try {
                String fallbackResponse = geminiService.generateJSON("", "roadmap");
                JsonNode rootNode = objectMapper.readTree(cleanJsonString(fallbackResponse));
                Roadmap roadmap = Roadmap.builder()
                        .user(currentUser)
                        .goal(goal)
                        .roadmapData(rootNode.toString())
                        .build();
                Roadmap saved = roadmapRepository.save(roadmap);
                return mapToDto(saved);
            } catch (Exception ex) {
                // emergency fallback
                Roadmap roadmap = Roadmap.builder()
                        .user(currentUser)
                        .goal(goal)
                        .roadmapData("{\"goal\":\"" + goal + "\",\"duration\":\"30 Days\",\"milestones\":[]}")
                        .build();
                Roadmap saved = roadmapRepository.save(roadmap);
                return mapToDto(saved);
            }
        }
    }

    public List<RoadmapResponseDto> getRoadmaps() {
        User currentUser = userService.getCurrentUser();
        List<Roadmap> list = roadmapRepository.findByUserOrderByCreatedAtDesc(currentUser);
        List<RoadmapResponseDto> dtos = new ArrayList<>();
        for (Roadmap r : list) {
            dtos.add(mapToDto(r));
        }
        return dtos;
    }

    private RoadmapResponseDto mapToDto(Roadmap r) {
        String duration = "30 Days";
        List<MilestoneDto> milestones = new ArrayList<>();

        try {
            JsonNode rootNode = objectMapper.readTree(r.getRoadmapData());
            duration = rootNode.path("duration").asText("30 Days");
            JsonNode milestonesNode = rootNode.path("milestones");
            milestones = objectMapper.readValue(milestonesNode.toString(), new TypeReference<List<MilestoneDto>>() {});
        } catch (Exception e) {
            logger.error("Failed to parse roadmap database content", e);
        }

        return RoadmapResponseDto.builder()
                .id(r.getId())
                .goal(r.getGoal())
                .duration(duration)
                .milestones(milestones)
                .createdAt(r.getCreatedAt())
                .build();
    }

    private String cleanJsonString(String input) {
        if (input == null) return "";
        String trimmed = input.trim();
        if (trimmed.startsWith("```")) {
            int firstLineBreak = trimmed.indexOf('\n');
            if (firstLineBreak != -1) {
                trimmed = trimmed.substring(firstLineBreak).trim();
            } else {
                trimmed = trimmed.replace("```json", "").replace("```", "").trim();
            }
            if (trimmed.endsWith("```")) {
                trimmed = trimmed.substring(0, trimmed.length() - 3).trim();
            }
        }
        return trimmed;
    }
}
