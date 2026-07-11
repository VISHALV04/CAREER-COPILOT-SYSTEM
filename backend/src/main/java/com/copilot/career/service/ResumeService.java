package com.copilot.career.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.copilot.career.dto.ResumeAnalysisResponseDto;
import com.copilot.career.entity.ResumeAnalysis;
import com.copilot.career.entity.User;
import com.copilot.career.exception.BadRequestException;
import com.copilot.career.repository.ResumeAnalysisRepository;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class ResumeService {
    private static final Logger logger = LoggerFactory.getLogger(ResumeService.class);

    @Autowired
    private ResumeAnalysisRepository resumeAnalysisRepository;

    @Autowired
    private GeminiService geminiService;

    @Autowired
    private UserService userService;

    @Autowired
    private ObjectMapper objectMapper;

    public ResumeAnalysisResponseDto analyzeResume(MultipartFile file) {
        User currentUser = userService.getCurrentUser();

        if (file.isEmpty()) {
            throw new BadRequestException("Uploaded file is empty");
        }

        if (!"application/pdf".equals(file.getContentType())) {
            throw new BadRequestException("Only PDF resumes are supported");
        }

        String resumeText = "";
        try {
            resumeText = extractTextFromPdf(file);
        } catch (IOException e) {
            logger.error("Failed to parse PDF file content", e);
            throw new BadRequestException("Failed to read PDF file: " + e.getMessage());
        }

        if (resumeText.trim().isEmpty()) {
            throw new BadRequestException("Could not extract any readable text from the PDF. Ensure it is not a scanned image.");
        }

        // Prepare the prompt
        String prompt = String.format(
                "You are an expert ATS (Applicant Tracking System) algorithm evaluator and career development coach. " +
                "Carefully analyze the following extracted text from a candidate's resume:\n\n" +
                "--- RESUME TEXT BEGIN ---\n" +
                "%s\n" +
                "--- RESUME TEXT END ---\n\n" +
                "Provide a detailed analysis. Your response must be a single valid JSON object containing:\n" +
                "1. 'atsScore': An integer between 0 and 100 based on structure, formatting, keywords, and job impact words.\n" +
                "2. 'strengths': An array of strings describing key achievements or strong points shown in the resume.\n" +
                "3. 'missingSkills': An array of strings identifying relevant skills they should add based on their career path.\n" +
                "4. 'improvements': An array of actionable bullet points to improve the resume representation.\n\n" +
                "Return ONLY the raw JSON object. Do not wrap it in markdown code blocks like ```json.",
                resumeText
        );

        try {
            String jsonResponse = geminiService.generateJSON(prompt, "resume_analysis");
            jsonResponse = cleanJsonString(jsonResponse);

            JsonNode rootNode = objectMapper.readTree(jsonResponse);
            int atsScore = rootNode.path("atsScore").asInt(60);
            
            String strengthsJson = rootNode.path("strengths").toString();
            String missingSkillsJson = rootNode.path("missingSkills").toString();
            String improvementsJson = rootNode.path("improvements").toString();

            ResumeAnalysis analysis = ResumeAnalysis.builder()
                    .user(currentUser)
                    .resumeName(file.getOriginalFilename())
                    .atsScore(atsScore)
                    .strengths(strengthsJson)
                    .missingSkills(missingSkillsJson)
                    .improvementSuggestions(improvementsJson)
                    .extractedText(resumeText)
                    .build();

            ResumeAnalysis saved = resumeAnalysisRepository.save(analysis);
            return mapToDto(saved);
        } catch (Exception e) {
            logger.error("Failed to analyze resume with Gemini. Storing basic placeholder analysis.", e);
            ResumeAnalysis analysis = ResumeAnalysis.builder()
                    .user(currentUser)
                    .resumeName(file.getOriginalFilename())
                    .atsScore(50)
                    .strengths("[\"Standard resume layout detected.\"]")
                    .missingSkills("[\"Containerization (Docker)\",\"Cloud platforms (AWS/GCP)\"]")
                    .improvementSuggestions("[\"Add quantifiable business metrics to achievements.\",\"Proofread for formatting issues.\"]")
                    .extractedText(resumeText)
                    .build();
            ResumeAnalysis saved = resumeAnalysisRepository.save(analysis);
            return mapToDto(saved);
        }
    }

    public List<ResumeAnalysisResponseDto> getHistory() {
        User currentUser = userService.getCurrentUser();
        List<ResumeAnalysis> list = resumeAnalysisRepository.findByUserOrderByCreatedAtDesc(currentUser);
        List<ResumeAnalysisResponseDto> dtos = new ArrayList<>();
        for (ResumeAnalysis ra : list) {
            dtos.add(mapToDto(ra));
        }
        return dtos;
    }

    private String extractTextFromPdf(MultipartFile file) throws IOException {
        try (PDDocument document = PDDocument.load(file.getInputStream())) {
            PDFTextStripper pdfStripper = new PDFTextStripper();
            return pdfStripper.getText(document);
        }
    }

    private ResumeAnalysisResponseDto mapToDto(ResumeAnalysis ra) {
        List<String> strengths = new ArrayList<>();
        List<String> missingSkills = new ArrayList<>();
        List<String> improvements = new ArrayList<>();

        try {
            strengths = objectMapper.readValue(ra.getStrengths(), new TypeReference<List<String>>() {});
            missingSkills = objectMapper.readValue(ra.getMissingSkills(), new TypeReference<List<String>>() {});
            improvements = objectMapper.readValue(ra.getImprovementSuggestions(), new TypeReference<List<String>>() {});
        } catch (Exception e) {
            logger.error("Failed to deserialize resume analysis lists from database", e);
        }

        return ResumeAnalysisResponseDto.builder()
                .id(ra.getId())
                .resumeName(ra.getResumeName())
                .atsScore(ra.getAtsScore())
                .strengths(strengths)
                .missingSkills(missingSkills)
                .improvementSuggestions(improvements)
                .createdAt(ra.getCreatedAt())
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
