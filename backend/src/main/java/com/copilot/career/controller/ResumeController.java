package com.copilot.career.controller;

import com.copilot.career.dto.ResumeAnalysisResponseDto;
import com.copilot.career.service.ResumeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {

    @Autowired
    private ResumeService resumeService;

    @PostMapping("/analyze")
    public ResponseEntity<ResumeAnalysisResponseDto> analyzeResume(@RequestParam("file") MultipartFile file) {
        ResumeAnalysisResponseDto response = resumeService.analyzeResume(file);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<List<ResumeAnalysisResponseDto>> getHistory() {
        List<ResumeAnalysisResponseDto> history = resumeService.getHistory();
        return ResponseEntity.ok(history);
    }
}
