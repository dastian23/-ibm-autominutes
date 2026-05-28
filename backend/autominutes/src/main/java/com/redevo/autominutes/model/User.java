package com.redevo.autominutes.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "\"user\"")
public class User {

    // Primary key, auto-incremented
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private String email;

    private String password;

    private Boolean admin = false;

    private String status;

    private String resetToken;

    private LocalDateTime resetTokenExpiry;

    // Automatically set to current utc+0 time when a new user is created
    private LocalDateTime createdAt = LocalDateTime.now(java.time.ZoneOffset.UTC);

    public User() {}

    public User(Long id, String name, String email, String password, Boolean admin, String status, LocalDateTime createdAt) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.password = password;
        this.admin = admin;
        this.status = status;
        this.createdAt = createdAt;
    }

    // Getters
    public Long getId() {
        return id;
    }
    public String getName() {
        return name;
    }
    public String getEmail() {
        return email;
    }
    public String getPassword() {
        return password;
    }
    public Boolean getIsAdmin() {
        return admin;
    }
    public String getStatus() {
        return status;
    }
    public String getResetToken() {
        return resetToken;
    }
    public LocalDateTime getResetTokenExpiry() {
        return resetTokenExpiry;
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
    public void setEmail(String email) {
        this.email = email;
    }
    public void setPassword(String password) {
        this.password = password;
    }
    public void setIsAdmin(Boolean admin) {
        this.admin = admin;
    }
    public void setStatus(String status) {
        this.status = status;
    }
    public void setResetToken(String resetToken) {
        this.resetToken = resetToken;
    }
    public void setResetTokenExpiry(LocalDateTime resetTokenExpiry) {
        this.resetTokenExpiry = resetTokenExpiry;
    }
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}