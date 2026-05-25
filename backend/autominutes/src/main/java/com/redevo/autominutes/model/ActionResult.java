package com.redevo.autominutes.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "action_result")
public class ActionResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "action_type_id")
    private ActionType actionType;

    @ManyToOne
    @JoinColumn(name = "custom_action_type_id")
    private CustomActionType customActionType;

    @Column(columnDefinition = "TEXT")
    private String result;

    @ManyToOne
    @JoinColumn(name = "meeting_id", nullable = false)
    private Meeting meeting;

    private LocalDateTime createdAt = LocalDateTime.now(java.time.ZoneOffset.UTC);

    public ActionResult() {}

    // Getters
    public Long getId() { return id; }
    public ActionType getActionType() { return actionType; }
    public CustomActionType getCustomActionType() { return customActionType; }
    public String getResult() { return result; }
    public Meeting getMeeting() { return meeting; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    // Setters
    public void setId(Long id) { this.id = id; }
    public void setActionType(ActionType actionType) { this.actionType = actionType; }
    public void setCustomActionType(CustomActionType customActionType) { this.customActionType = customActionType; }
    public void setResult(String result) { this.result = result; }
    public void setMeeting(Meeting meeting) { this.meeting = meeting; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
