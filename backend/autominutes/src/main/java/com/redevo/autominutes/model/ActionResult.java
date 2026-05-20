package com.redevo.autominutes.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "action_result")
public class ActionResult {

    // Primary key, auto-incremented
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Foreign key referencing the action type used
    @ManyToOne
    @JoinColumn(name = "action_type_id", nullable = false)
    private ActionType actionType;

    @Column(columnDefinition = "TEXT")
    private String result;

    // Foreign key referencing the meeting this result belongs to
    @ManyToOne
    @JoinColumn(name = "meeting_id", nullable = false)
    private Meeting meeting;

    // Automatically set to current utc+0 time when a new action result is created
    private LocalDateTime createdAt = LocalDateTime.now(java.time.ZoneOffset.UTC);

    public ActionResult() {}

    public ActionResult(Long id, ActionType actionType, String result, Meeting meeting, LocalDateTime createdAt) {
        this.id = id;
        this.actionType = actionType;
        this.result = result;
        this.meeting = meeting;
        this.createdAt = createdAt;
    }

    // Getters
    public Long getId() {
        return id;
    }
    public ActionType getActionType() {
        return actionType;
    }
    public String getResult() {
        return result;
    }
    public Meeting getMeeting() {
        return meeting;
    }
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    // Setters
    public void setId(Long id) {
        this.id = id;
    }
    public void setActionType(ActionType actionType) {
        this.actionType = actionType;
    }
    public void setResult(String result) {
        this.result = result;
    }
    public void setMeeting(Meeting meeting) {
        this.meeting = meeting;
    }
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}