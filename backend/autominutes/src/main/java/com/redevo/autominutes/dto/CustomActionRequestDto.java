package com.redevo.autominutes.dto;

public class CustomActionRequestDto {

    private String name;
    private String prompt;

    public CustomActionRequestDto() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPrompt() { return prompt; }
    public void setPrompt(String prompt) { this.prompt = prompt; }
}
