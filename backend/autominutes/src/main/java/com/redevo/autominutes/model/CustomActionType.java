package com.redevo.autominutes.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "custom_action_type")
public class CustomActionType extends BaseActionType{

    // Primary key, auto-incremented
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(columnDefinition = "TEXT")
    private String prompt;

    // Automatically set to current utc+0 time when a new custom action type is created
    private LocalDateTime createdAt = LocalDateTime.now(java.time.ZoneOffset.UTC);

    public CustomActionType() {}

    public CustomActionType(Long id, String name, String prompt, LocalDateTime createdAt) {
        this.id = id;
        this.name = name;
        this.prompt = prompt;
        this.createdAt = createdAt;
    }

    // Getters
    public Long getId() {
        return id;
    }
    public String getName() {
        return name;
    }
    public String getPrompt() {
        return prompt;
    }
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    // Setters
    public void setId(Long id) {
        this.id = id;
    }
    public void setName(String name) {
        this.name = name;
    }
    public void setPrompt(String prompt) {
        this.prompt = prompt;
    }
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}