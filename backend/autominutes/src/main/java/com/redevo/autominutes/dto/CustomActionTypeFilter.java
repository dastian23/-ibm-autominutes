package com.redevo.autominutes.dto;

public class CustomActionTypeFilter {

    private String name;
    private String prompt;

    public CustomActionTypeFilter() {}

    // Getters
    public String getName() {return name;}
    public String getPrompt() {return prompt;}

    // Setters
    public void setName(String name) {this.name = name;}
    public void setPrompt(String prompt) {this.prompt = prompt;}
}