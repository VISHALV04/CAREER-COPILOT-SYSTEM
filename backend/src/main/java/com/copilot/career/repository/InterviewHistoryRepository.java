package com.copilot.career.repository;

import com.copilot.career.entity.InterviewHistory;
import com.copilot.career.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface InterviewHistoryRepository extends JpaRepository<InterviewHistory, Long> {
    List<InterviewHistory> findByUserOrderByCreatedAtDesc(User user);
    List<InterviewHistory> findByUserIdOrderByCreatedAtDesc(Long userId);
}
