package com.copilot.career.repository;

import com.copilot.career.entity.Roadmap;
import com.copilot.career.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RoadmapRepository extends JpaRepository<Roadmap, Long> {
    List<Roadmap> findByUserOrderByCreatedAtDesc(User user);
    List<Roadmap> findByUserIdOrderByCreatedAtDesc(Long userId);
}
