package com.redevo.autominutes.service;

import com.redevo.autominutes.model.ActionResult;

public interface AiService {
    void summariseMeeting(Long meetingId);
    ActionResult runCustomAction(Long meetingId, Long customActionTypeId);
}
