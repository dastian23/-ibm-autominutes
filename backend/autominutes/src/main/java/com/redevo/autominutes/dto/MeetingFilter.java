package com.redevo.autominutes.dto;

public class MeetingFilter {

    private Long creatorId;
    private String title;

    public MeetingFilter() {}

    // Getters
    public long getCreatorId() { return creatorId; }
    public String getTitle() { return title; }

    // Setters
    public void setCreatorId(long creatorID) { this.creatorId = creatorId; }
    public void setTitle(String title) { this.title=title; }
}

