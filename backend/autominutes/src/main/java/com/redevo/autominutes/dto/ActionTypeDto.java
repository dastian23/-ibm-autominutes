package com.redevo.autominutes.dto;

public class ActionTypeDto {

    private String name;
    private String prompt;

    public ActionTypeDto() {}

    public ActionTypeDto(String name, String prompt) {
        this.name = name;
        this.prompt = prompt;
    }

    // Getters
    public String getName() {return name;}
    public String getPrompt() {return prompt;}

    // Setters
    public void setName(String name) {this.name = name;}
    public void setPrompt(String prompt) {this.prompt = prompt;}
}