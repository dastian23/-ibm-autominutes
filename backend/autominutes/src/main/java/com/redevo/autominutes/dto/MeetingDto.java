package com.redevo.autominutes.dto;

public class MeetingDto {

    private Long creatorId;
    private String title;
    private String description;
    private String transcript;

    public MeetingDto(){}

    public MeetingDto(long creatorId, String title, String description, String transcript) {
        this.creatorId = creatorId;
        this.title = title;
        this.description = description;
        this.transcript = transcript;
    }

    // Getters
    public long getCreatorId() { return creatorId; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getTranscript() { return transcript; }

    // Setters
    public void setCreatorId(long creatorId) { this.creatorId = creatorId; }
    public void setTitle(String title) { this.title = title; }
    public void setDescription(String description) { this.description = description; }
    public void setTranscript(String transcript) { this.transcript = transcript; }
}