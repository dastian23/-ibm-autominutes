package com.redevo.autominutes.dto;

public class ResetPasswordDto {

    private String token;
    private String newPassword;

    public ResetPasswordDto() {}

    public ResetPasswordDto(String token, String newPassword) {
        this.token = token;
        this.newPassword = newPassword;
    }

    public String getToken() { return token; }
    public String getNewPassword() { return newPassword; }

    public void setToken(String token) { this.token = token; }
    public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
}
