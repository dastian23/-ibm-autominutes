package com.redevo.autominutes.dto;

import com.redevo.autominutes.model.User;

public class LoginResponseDto {

    private User user;

    public LoginResponseDto() {}

    public LoginResponseDto(User user) {
        this.user = user;
    }

    // Getters
    public User getUser() { return user; }

    // Setters
    public void setUser(User user) { this.user = user; }
}
