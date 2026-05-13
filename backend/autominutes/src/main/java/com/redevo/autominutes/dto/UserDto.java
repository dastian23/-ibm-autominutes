package com.redevo.autominutes.dto;

public class UserDto {

    private String name;
    private String email;
    private String password;
    private Boolean admin;
    private String status;

    public UserDto() {}

    public UserDto(String name, String email, String password, Boolean admin, String status) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.admin = admin;
        this.status = status;
    }

    // Getters
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPassword() { return password; }
    public Boolean getAdmin() { return admin; }
    public String getStatus() { return status; }

    // Setters
    public void setName(String name) { this.name = name; }
    public void setEmail(String email) { this.email = email; }
    public void setPassword(String password) { this.password = password; }
    public void setAdmin(Boolean admin) { this.admin = admin; }
    public void setStatus(String status) { this.status = status; }
}