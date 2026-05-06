package com.smartdesk.backend.repository;

import com.smartdesk.backend.entity.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    @Query("SELECT a FROM ActivityLog a WHERE a.candidateId = :candidateId ORDER BY a.timestamp DESC LIMIT 1")
    Optional<ActivityLog> findFirstByCandidateIdOrderByTimestampDesc(@Param("candidateId") String candidateId);
}
