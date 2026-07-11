package com.copilot.career.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "resume_analysis")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "resume_name", nullable = false)
    private String resumeName;

    @Column(name = "ats_score", nullable = false)
    private Integer atsScore;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String strengths; // JSON array of strengths

    @Column(name = "missing_skills", nullable = false, columnDefinition = "TEXT")
    private String missingSkills; // JSON array of missing skills

    @Column(name = "improvement_suggestions", nullable = false, columnDefinition = "TEXT")
    private String improvementSuggestions; // JSON array of improvement suggestions

    @Column(name = "extracted_text", nullable = false, columnDefinition = "TEXT")
    private String extractedText;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
