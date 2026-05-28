package com.redevo.autominutes.dto;

public class UpdateProfileDto {

    private String name;

    public UpdateProfileDto() {}

    public UpdateProfileDto(String name) { this.name = name; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
}
