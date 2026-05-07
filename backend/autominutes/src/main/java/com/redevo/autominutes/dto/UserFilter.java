package com.redevo.autominutes.dto;

public class UserFilter {

    private String status;
    private Boolean isAdmin;

    public UserFilter() {}

    // Getters
    public String getStatus() { return status; }
    public Boolean getIsAdmin() { return isAdmin; }

    // Setters
    public void setStatus(String status) { this.status = status; }
    public void setIsAdmin(Boolean isAdmin) { this.isAdmin = isAdmin; }
}