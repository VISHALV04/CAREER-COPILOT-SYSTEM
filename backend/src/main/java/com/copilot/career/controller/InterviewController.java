package com.copilot.career.controller;

import com.copilot.career.dto.InterviewResponseDto;
import com.copilot.career.dto.InterviewStartDto;
import com.copilot.career.dto.InterviewSubmitDto;
import com.copilot.career.service.InterviewService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/interviews")
public class InterviewController {

    @Autowired
    private InterviewService interviewService;

    @PostMapping("/generate")
    public ResponseEntity<List<String>> generateQuestions(@Valid @RequestBody InterviewStartDto startDto) {
        List<String> questions = interviewService.generateQuestions(startDto.getJobRole());
        return ResponseEntity.ok(questions);
    }

    @PostMapping("/evaluate")
    public ResponseEntity<InterviewResponseDto> evaluateAnswers(@Valid @RequestBody InterviewSubmitDto submitDto) {
        InterviewResponseDto response = interviewService.evaluateAnswers(submitDto);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<List<InterviewResponseDto>> getHistory() {
        List<InterviewResponseDto> history = interviewService.getHistory();
        return ResponseEntity.ok(history);
    }

    @GetMapping("/{id}")
    public ResponseEntity<InterviewResponseDto> getById(@PathVariable Long id) {
        InterviewResponseDto response = interviewService.getById(id);
        return ResponseEntity.ok(response);
    }
}
