package com.smartdesk.backend.service;

import com.smartdesk.backend.entity.Candidate;
import com.smartdesk.backend.repository.CandidateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class CandidateService {

    @Autowired
    private CandidateRepository repository;

    public void updateCandidate(Map<String, Object> data) {

        String id = data.getOrDefault("candidateId", "CAND_001").toString();
        String name = data.getOrDefault("candidateName", "Unknown").toString();
        int confidence = Integer.parseInt(data.getOrDefault("confidence", 0).toString());
        String status = data.getOrDefault("state",
                        data.getOrDefault("status", "OFFLINE")).toString();

        Candidate candidate = repository.findById(id).orElse(new Candidate());

        // SET BASIC DATA
        candidate.setId(id);
        candidate.setName(name);
        candidate.setScore(confidence);
        candidate.setLastStatus(status);
        candidate.setLastUpdatedTime(LocalDateTime.now());

        // 🔥 FIX: ACCUMULATE TIME (DO NOT OVERWRITE)
        long focus = candidate.getFocusTime();
        long distracted = candidate.getDistractedTime();

        if (status.equalsIgnoreCase("FOCUSED")) {
            focus += 2000; // every 2 sec
        } else if (status.equalsIgnoreCase("DISTRACTED")) {
            distracted += 2000;
        }

        candidate.setFocusTime(focus);
        candidate.setDistractedTime(distracted);

        repository.save(candidate);
    }

    public Map<String, Object> getLatestStatus() {
        return repository.findAll().stream()
                .max(Comparator.comparing(Candidate::getLastUpdatedTime))
                .map(this::mapToResponse)
                .orElse(getEmptyResponse());
    }

    private Map<String, Object> mapToResponse(Candidate c) {
        Map<String, Object> res = new HashMap<>();

        res.put("candidateId", c.getId());
        res.put("candidateName", c.getName());

        // 🔥 SUPPORT BOTH FRONTEND TYPES
        res.put("confidence", c.getScore());
        res.put("score", c.getScore());

        res.put("focusTime", c.getFocusTime());
        res.put("distractedTime", c.getDistractedTime());

        res.put("state", c.getLastStatus());
        res.put("status", c.getLastStatus());

        long total = c.getFocusTime() + c.getDistractedTime();
        long productivity = total > 0 ? (c.getFocusTime() * 100) / total : 0;

        res.put("productivity", productivity);

        return res;
    }

    private Map<String, Object> getEmptyResponse() {
        Map<String, Object> res = new HashMap<>();
        res.put("candidateName", "Waiting...");
        res.put("candidateId", "");
        res.put("confidence", 0);
        res.put("score", 0);
        res.put("focusTime", 0);
        res.put("distractedTime", 0);
        res.put("productivity", 0);
        res.put("state", "OFFLINE");
        res.put("status", "OFFLINE");
        return res;
    }
}
