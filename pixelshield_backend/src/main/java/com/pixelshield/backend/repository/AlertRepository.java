package com.pixelshield.backend.repository;

import com.pixelshield.backend.model.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {

    List<Alert> findByResolvedFalse();

    List<Alert> findAllByOrderByCreatedAtDesc();
    List<Alert> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    boolean existsBySourceIpAndTitleAndResolvedFalseAndCreatedAtAfter(
            String sourceIp, String title, LocalDateTime since);
}