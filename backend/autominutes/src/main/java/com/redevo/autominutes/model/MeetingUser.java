package com.redevo.autominutes.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "meeting_user")
public class MeetingUser {

    // Primary key, auto-incremented
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Foreign key referencing the meeting
    @ManyToOne
    @JoinColumn(name = "meeting_id", nullable = false)
    private Meeting meeting;

    // Foreign key referencing the user
    @ManyToOne
    @JoinColumn(name = "users_id", nullable = false)
    private User user;

    private String role;

    // Automatically set to current utc+0 time when a new association is created
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now(java.time.ZoneOffset.UTC);

    public MeetingUser() {}

    public MeetingUser(Long id, Meeting meeting, User user, String role, LocalDateTime createdAt) {
        this.id = id;
        this.meeting = meeting;
        this.user = user;
        this.role = role;
        this.createdAt = createdAt;
    }

    // Getters
    public Long getId() {
        return id;
    }
    public Meeting getMeeting() {
        return meeting;
    }
    public User getUser() {
        return user;
    }
    public String getRole() {
        return role;
    }
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    // Setters
    public void setId(Long id) {
        this.id = id;
    }
    public void setMeeting(Meeting meeting) {
        this.meeting = meeting;
    }
    public void setUser(User user) {
        this.user = user;
    }
    public void setRole(String role) {
        this.role = role;
    }
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}