package com.redevo.autominutes.dto;

import java.time.LocalDateTime;

public class MeetingFilter {

    private Long creatorId;
    private Long userId;
    private String title;

    private LocalDateTime startDate;

    private LocalDateTime endDate;

    private String sortBy;

    private String sortDir;

    public MeetingFilter() {}

    public Long getCreatorId() { return creatorId; }
    public Long getUserId() { return userId; }
    public String getTitle() { return title; }
    public LocalDateTime getStartDate() { return startDate; }
    public LocalDateTime getEndDate() { return endDate; }
    public String getSortBy() { return sortBy; }
    public String getSortDir() { return sortDir; }

    public void setCreatorId(Long creatorId) { this.creatorId = creatorId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setTitle(String title) { this.title = title; }
    public void setStartDate(LocalDateTime startDate) { this.startDate = startDate; }
    public void setEndDate(LocalDateTime endDate) { this.endDate = endDate; }
    public void setSortBy(String sortBy) { this.sortBy = sortBy; }
    public void setSortDir(String sortDir) { this.sortDir = sortDir; }
}

