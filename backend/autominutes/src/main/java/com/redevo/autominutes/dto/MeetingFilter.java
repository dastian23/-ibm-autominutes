package com.redevo.autominutes.dto;

import java.time.LocalDateTime;

public class MeetingFilter {

    private Long creatorId;
    private String title;

    private LocalDateTime startDate;

    private LocalDateTime endDate;

    public MeetingFilter() {}

    // Getters
    public Long getCreatorId() { return creatorId; }
    public String getTitle() { return title; }

    public LocalDateTime getStartDate() { return startDate; }
    public LocalDateTime getEndDate() { return endDate; }




    // Setters
    public void setCreatorId(Long creatorId) { this.creatorId = creatorId; }
    public void setTitle(String title) { this.title=title; }
}

