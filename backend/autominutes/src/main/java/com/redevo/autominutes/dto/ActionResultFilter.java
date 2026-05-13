package com.redevo.autominutes.dto;

public class ActionResultFilter {

    private Long actionTypeId;
    private String result;
    private Long meetingId;

    public ActionResultFilter() {}

    // Getters
    public Long getActionTypeId() {return actionTypeId;}
    public String getResult() {return result;}
    public Long getMeetingId() {return meetingId;}

    // Setters
    public void setActionTypeId(Long actionTypeId) {this.actionTypeId = actionTypeId;}
    public void setResult(String result) {this.result = result;}
    public void setMeetingId(Long meetingId) {this.meetingId = meetingId;}
}