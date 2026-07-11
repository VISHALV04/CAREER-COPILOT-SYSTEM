package com.copilot.career.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.copilot.career.dto.DashboardSummaryDto;
import com.copilot.career.dto.InterviewResponseDto;
import com.copilot.career.dto.ResumeAnalysisResponseDto;
import com.copilot.career.dto.RoadmapResponseDto;
import com.copilot.career.dto.InterviewResponseDto.QuestionEvaluationDto;
import com.copilot.career.entity.InterviewHistory;
import com.copilot.career.entity.ResumeAnalysis;
import com.copilot.career.entity.Roadmap;
import com.copilot.career.entity.User;
import com.copilot.career.repository.InterviewHistoryRepository;
import com.copilot.career.repository.ResumeAnalysisRepository;
import com.copilot.career.repository.RoadmapRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {
    private static final Logger logger = LoggerFactory.getLogger(DashboardService.class);

    @Autowired
    private InterviewHistoryRepository interviewHistoryRepository;

    @Autowired
    private ResumeAnalysisRepository resumeAnalysisRepository;

    @Autowired
    private RoadmapRepository roadmapRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private InterviewService interviewService;

    @Autowired
    private ResumeService resumeService;

    @Autowired
    private RoadmapService roadmapService;

    @Autowired
    private ObjectMapper objectMapper;

    public DashboardSummaryDto getSummary() {
        User user = userService.getCurrentUser();

        // 1. Fetch raw data
        List<InterviewHistory> interviews = interviewHistoryRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        List<ResumeAnalysis> resumes = resumeAnalysisRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        List<Roadmap> roadmaps = roadmapRepository.findByUserIdOrderByCreatedAtDesc(user.getId());

        // 2. Counts
        long totalInterviews = interviews.size();
        long totalResumes = resumes.size();
        long totalRoadmaps = roadmaps.size();

        // 3. Metrics
        double averageInterviewScore = 0.0;
        if (totalInterviews > 0) {
            averageInterviewScore = interviews.stream()
                    .mapToInt(InterviewHistory::getOverallScore)
                    .average()
                    .orElse(0.0);
            // Round to 1 decimal place
            averageInterviewScore = Math.round(averageInterviewScore * 10.0) / 10.0;
        }

        Integer latestInterviewScore = null;
        if (totalInterviews > 0) {
            latestInterviewScore = interviews.get(0).getOverallScore();
        }

        Integer latestAtsScore = null;
        if (totalResumes > 0) {
            latestAtsScore = resumes.get(0).getAtsScore();
        }

        // 4. Derive Weak Topics
        // Strategy: Look at interview questions where score was low (< 7 out of 10) AND pull missing skills from resume
        Set<String> weakTopicsSet = new LinkedHashSet<>();
        
        // From resume
        if (totalResumes > 0) {
            try {
                List<String> missing = objectMapper.readValue(resumes.get(0).getMissingSkills(), new TypeReference<List<String>>() {});
                weakTopicsSet.addAll(missing);
            } catch (Exception e) {
                logger.error("Failed to parse missing skills in dashboard summary", e);
            }
        }

        // From interviews
        for (InterviewHistory h : interviews) {
            try {
                List<QuestionEvaluationDto> evals = objectMapper.readValue(h.getQuestionsAnswers(), new TypeReference<List<QuestionEvaluationDto>>() {});
                for (QuestionEvaluationDto eval : evals) {
                    if (eval.getScore() != null && eval.getScore() < 7) {
                        // Extract a shorthand topic or use the question
                        String question = eval.getQuestion();
                        if (question.length() > 40) {
                            // Extract key phrases or summarize
                            weakTopicsSet.add(question.substring(0, 37) + "...");
                        } else {
                            weakTopicsSet.add(question);
                        }
                    }
                }
            } catch (Exception e) {
                logger.error("Failed to parse interview questions answers in dashboard summary", e);
            }
        }

        // Limit to top 6 weak topics
        List<String> weakTopics = weakTopicsSet.stream()
                .limit(6)
                .collect(Collectors.toList());

        if (weakTopics.isEmpty()) {
            weakTopics.add("No critical gaps detected. Practice interviews to surface focus areas!");
        }

        // 5. Convert recent activities to DTOs (limit to 5)
        List<InterviewResponseDto> recentInterviews = interviewService.getHistory().stream()
                .limit(5)
                .collect(Collectors.toList());

        List<ResumeAnalysisResponseDto> recentResumes = resumeService.getHistory().stream()
                .limit(5)
                .collect(Collectors.toList());

        List<RoadmapResponseDto> recentRoadmaps = roadmapService.getRoadmaps().stream()
                .limit(5)
                .collect(Collectors.toList());

        return DashboardSummaryDto.builder()
                .userId(user.getId())
                .username(user.getUsername())
                .totalInterviews(totalInterviews)
                .averageInterviewScore(averageInterviewScore)
                .latestInterviewScore(latestInterviewScore)
                .totalResumes(totalResumes)
                .latestAtsScore(latestAtsScore)
                .totalRoadmaps(totalRoadmaps)
                .weakTopics(weakTopics)
                .recentInterviews(recentInterviews)
                .recentResumes(recentResumes)
                .recentRoadmaps(recentRoadmaps)
                .build();
    }
}
