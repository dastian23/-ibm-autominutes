package com.redevo.autominutes.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "meeting")
public class Meeting {

    // Primary key, auto-incremented
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    // Foreign key referencing the user who created this meeting
    @ManyToOne
    @JoinColumn(name = "creator_id", nullable = false)
    private User creator;

    @Column(columnDefinition = "TEXT")
    private String transcript;

    // Automatically set to current utc+0 time when a new meeting is created
    private LocalDateTime createdAt = LocalDateTime.now(java.time.ZoneOffset.UTC);

    @Transient
    private int participantCount;

    public Meeting() {}

    public Meeting(Long id, String title, String description, User creator, String transcript, LocalDateTime createdAt) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.creator = creator;
        this.transcript = transcript;
        this.createdAt = createdAt;
    }

    // Getters
    public Long getId() {
        return id;
    }
    public String getTitle() {
        return title;
    }
    public String getDescription() {
        return description;
    }
    public User getCreator() {
        return creator;
    }
    public String getTranscript() {
        return transcript;
    }
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    public int getParticipantCount() {
        return participantCount;
    }

    // Setters
    public void setId(Long id) {
        this.id = id;
    }
    public void setTitle(String title) {
        this.title = title;
    }
    public void setDescription(String description) {
        this.description = description;
    }
    public void setCreator(User creator) {
        this.creator = creator;
    }
    public void setTranscript(String transcript) {
        this.transcript = transcript;
    }
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    public void setParticipantCount(int participantCount) {
        this.participantCount = participantCount;
    }
}