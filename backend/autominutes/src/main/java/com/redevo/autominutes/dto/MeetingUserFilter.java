package com.redevo.autominutes.dto;

public class MeetingUserFilter {

    private Long meetingId;
    private Long userId;
    private String role;

    public MeetingUserFilter() {}

    // Getters
    public Long getMeetingId() {return meetingId;}
    public Long getUserId() {return userId;}
    public String getRole() {return role;}

    // Setters
    public void setMeetingId(Long meetingId) {this.meetingId = meetingId;}
    public void setUserId(Long userId) {this.userId = userId;}
    public void setRole(String role) {this.role = role;}
}