package com.smartdesk.backend.repository;

import com.smartdesk.backend.entity.Candidate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

// import java.util.Optional;

@Repository
public interface CandidateRepository extends JpaRepository<Candidate, String> {
}
