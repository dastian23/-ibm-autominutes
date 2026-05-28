package com.redevo.autominutes.dto;

import com.redevo.autominutes.model.User;

public class AuthResponseDto {

    private String token;
    private User user;

    public AuthResponseDto() {}

    public AuthResponseDto(String token, User user) {
        this.token = token;
        this.user = user;
    }

    public String getToken() { return token; }
    public User getUser() { return user; }

    public void setToken(String token) { this.token = token; }
    public void setUser(User user) { this.user = user; }
}
