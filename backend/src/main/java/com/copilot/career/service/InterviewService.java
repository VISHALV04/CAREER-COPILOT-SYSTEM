package com.copilot.career.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.copilot.career.dto.InterviewResponseDto;
import com.copilot.career.dto.InterviewResponseDto.QuestionEvaluationDto;
import com.copilot.career.dto.InterviewSubmitDto;
import com.copilot.career.entity.InterviewHistory;
import com.copilot.career.entity.User;
import com.copilot.career.exception.BadRequestException;
import com.copilot.career.exception.ResourceNotFoundException;
import com.copilot.career.repository.InterviewHistoryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;

@Service
public class InterviewService {
    private static final Logger logger = LoggerFactory.getLogger(InterviewService.class);

    @Autowired
    private InterviewHistoryRepository interviewHistoryRepository;

    @Autowired
    private GeminiService geminiService;

    @Autowired
    private UserService userService;

    @Autowired
    private ObjectMapper objectMapper;

    public List<String> generateQuestions(String jobRole) {
        String prompt = String.format(
                "You are an expert technical interviewer. Generate exactly 5 challenging technical interview questions for a candidate applying for the role of '%s'. " +
                "The questions should test core concepts, practical scenarios, and best practices. " +
                "Your response must be a valid JSON array of strings containing ONLY the questions. " +
                "Do NOT include any markdown block markers like ```json or trailing text. Example output:\n" +
                "[\"Question 1\", \"Question 2\", \"Question 3\", \"Question 4\", \"Question 5\"]",
                jobRole
        );

        String fallbackType = "interview_questions_java";
        if (jobRole.toLowerCase().contains("spring")) {
            fallbackType = "interview_questions_springboot";
        } else if (jobRole.toLowerCase().contains("full")) {
            fallbackType = "interview_questions_fullstack";
        }

        try {
            String jsonResponse = geminiService.generateJSON(prompt, fallbackType);
            // Clean up any accidental markdown blocks if Gemini didn't obey
            jsonResponse = cleanJsonString(jsonResponse);
            return objectMapper.readValue(jsonResponse, new TypeReference<List<String>>() {});
        } catch (Exception e) {
            logger.error("Failed to generate or parse interview questions. Returning fallback.", e);
            // Re-fetch using standard fallback
            try {
                String fallbackResponse = geminiService.generateJSON("", fallbackType);
                return objectMapper.readValue(cleanJsonString(fallbackResponse), new TypeReference<List<String>>() {});
            } catch (Exception ex) {
                List<String> list = new ArrayList<>();
                list.add("Explain the core features of " + jobRole + ".");
                list.add("What are the best practices for coding in " + jobRole + "?");
                return list;
            }
        }
    }

    public InterviewResponseDto evaluateAnswers(InterviewSubmitDto submitDto) {
        User currentUser = userService.getCurrentUser();

        // Convert the QA list to a readable format for prompt
        StringBuilder qaBuilder = new StringBuilder();
        for (int i = 0; i < submitDto.getAnswers().size(); i++) {
            InterviewSubmitDto.AnswerDto ans = submitDto.getAnswers().get(i);
            qaBuilder.append(String.format("Question %d: %s\nAnswer %d: %s\n\n", i + 1, ans.getQuestion(), i + 1, ans.getUserAnswer()));
        }

        String prompt = String.format(
                "You are an expert technical interviewer evaluating a candidate's responses for a '%s' position.\n" +
                "Review the following questions and candidate answers:\n\n" +
                "%s\n" +
                "Evaluate each answer. Provide:\n" +
                "1. An overallScore (integer from 0 to 100).\n" +
                "2. A brief overallFeedback summarizing strengths and areas of improvements.\n" +
                "3. A list of 'evaluations', each containing:\n" +
                "   - 'question': The question text\n" +
                "   - 'userAnswer': The candidate's answer\n" +
                "   - 'score': score out of 10 for this answer (integer)\n" +
                "   - 'correctAnswer': The ideal concept/technical details expected for a high rating\n" +
                "   - 'feedback': Constructive criticism on what was missing or how they could improve this answer\n\n" +
                "Your response must be a valid JSON object matching this structure and must NOT include markdown wrappers like ```json:\n" +
                "{\n" +
                "  \"overallScore\": 85,\n" +
                "  \"overallFeedback\": \"Summary feedback...\",\n" +
                "  \"evaluations\": [\n" +
                "     {\n" +
                "       \"question\": \"...\",\n" +
                "       \"userAnswer\": \"...\",\n" +
                "       \"score\": 8,\n" +
                "       \"correctAnswer\": \"...\",\n" +
                "       \"feedback\": \"...\"\n" +
                "     }\n" +
                "  ]\n" +
                "}",
                submitDto.getJobRole(),
                qaBuilder.toString()
        );

        try {
            String jsonResponse = geminiService.generateJSON(prompt, "interview_evaluation");
            jsonResponse = cleanJsonString(jsonResponse);
            
            JsonNode rootNode = objectMapper.readTree(jsonResponse);
            int overallScore = rootNode.path("overallScore").asInt(70);
            String overallFeedback = rootNode.path("overallFeedback").asText("Good attempt. More practice required.");
            JsonNode evaluationsNode = rootNode.path("evaluations");
            
            String evaluationsString = evaluationsNode.toString();

            InterviewHistory history = InterviewHistory.builder()
                    .user(currentUser)
                    .jobRole(submitDto.getJobRole())
                    .questionsAnswers(evaluationsString)
                    .overallScore(overallScore)
                    .overallFeedback(overallFeedback)
                    .build();

            InterviewHistory saved = interviewHistoryRepository.save(history);
            return mapToDto(saved);
        } catch (Exception e) {
            logger.error("Failed to evaluate answers. Creating emergency database record with defaults.", e);
            
            // Generate fallback
            InterviewHistory history = InterviewHistory.builder()
                    .user(currentUser)
                    .jobRole(submitDto.getJobRole())
                    .questionsAnswers("[]")
                    .overallScore(65)
                    .overallFeedback("Evaluation processed with system fallback. Please check individual responses.")
                    .build();
            InterviewHistory saved = interviewHistoryRepository.save(history);
            return mapToDto(saved);
        }
    }

    public List<InterviewResponseDto> getHistory() {
        User currentUser = userService.getCurrentUser();
        List<InterviewHistory> list = interviewHistoryRepository.findByUserOrderByCreatedAtDesc(currentUser);
        List<InterviewResponseDto> responseList = new ArrayList<>();
        for (InterviewHistory h : list) {
            try {
                responseList.add(mapToDto(h));
            } catch (Exception e) {
                logger.error("Error mapping interview record id: {}", h.getId(), e);
            }
        }
        return responseList;
    }

    public InterviewResponseDto getById(Long id) {
        User currentUser = userService.getCurrentUser();
        InterviewHistory history = interviewHistoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Interview history not found: " + id));

        if (!history.getUser().getId().equals(currentUser.getId())) {
            throw new BadRequestException("Unauthorized access to interview history");
        }

        return mapToDto(history);
    }

    private InterviewResponseDto mapToDto(InterviewHistory h) {
        List<QuestionEvaluationDto> evaluations = new ArrayList<>();
        try {
            evaluations = objectMapper.readValue(h.getQuestionsAnswers(), new TypeReference<List<QuestionEvaluationDto>>() {});
        } catch (Exception e) {
            logger.error("Failed to deserialize evaluations JSON string: {}", h.getQuestionsAnswers());
        }

        return InterviewResponseDto.builder()
                .id(h.getId())
                .jobRole(h.getJobRole())
                .overallScore(h.getOverallScore())
                .overallFeedback(h.getOverallFeedback())
                .evaluations(evaluations)
                .createdAt(h.getCreatedAt())
                .build();
    }

    private String cleanJsonString(String input) {
        if (input == null) return "";
        String trimmed = input.trim();
        if (trimmed.startsWith("```")) {
            // Remove beginning marker (e.g. ```json or ```)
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
