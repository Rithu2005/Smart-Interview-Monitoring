package com.smartdesk.backend.controller;

import com.smartdesk.backend.service.CandidateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
public class MonitoringController {

    @Autowired
    private CandidateService service;

    @PostMapping("/ai-data")
    public Map<String, String> receiveData(@RequestBody Map<String, Object> data) {
        System.out.println("RECEIVED: " + data);
        service.updateCandidate(data);
        return Map.of("status", "success");
    }

    @GetMapping("/status")
    public Map<String, Object> getStatus() {
        return service.getLatestStatus();
    }
}
