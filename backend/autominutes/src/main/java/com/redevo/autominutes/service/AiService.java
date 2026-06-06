package com.redevo.autominutes.service;

import java.util.concurrent.CompletableFuture;
import com.redevo.autominutes.model.ActionResult;

public interface AiService {
    void summariseMeeting(Long meetingId);
    CompletableFuture<Void> summariseMeetingAsync(Long meetingId);
    CompletableFuture<Void> forceSummariseMeetingAsync(Long meetingId);
    ActionResult runCustomAction(Long meetingId, Long customActionTypeId);
}
