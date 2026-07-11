package com.copilot.career.repository;

import com.copilot.career.entity.ResumeAnalysis;
import com.copilot.career.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ResumeAnalysisRepository extends JpaRepository<ResumeAnalysis, Long> {
    List<ResumeAnalysis> findByUserOrderByCreatedAtDesc(User user);
    List<ResumeAnalysis> findByUserIdOrderByCreatedAtDesc(Long userId);
}
