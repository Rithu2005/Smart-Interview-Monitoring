package com.smartdesk.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "candidates")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Candidate {
    @Id
    private String id;

    private String name;
    private int score;
    private long focusTime;
    private long distractedTime;
    private String lastStatus;
    private LocalDateTime lastUpdatedTime;
}
