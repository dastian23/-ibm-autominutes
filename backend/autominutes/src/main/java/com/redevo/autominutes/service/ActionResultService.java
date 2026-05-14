package com.redevo.autominutes.service;

import com.redevo.autominutes.dto.ActionResultDto;
import com.redevo.autominutes.dto.ActionResultFilter;
import com.redevo.autominutes.model.ActionResult;
import com.redevo.autominutes.model.ActionType;
import com.redevo.autominutes.model.Meeting;
import com.redevo.autominutes.repository.ActionResultRepository;
import com.redevo.autominutes.repository.ActionTypeRepository;
import com.redevo.autominutes.repository.MeetingRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

@Service
public class ActionResultService {
    private final ActionResultRepository actionResultRepository;
    private final ActionTypeRepository actionTypeRepository;
    private final MeetingRepository meetingRepository;

    public ActionResultService(ActionResultRepository actionResultRepository, ActionTypeRepository actionTypeRepository, MeetingRepository meetingRepository) {
        this.actionResultRepository = actionResultRepository;
        this.actionTypeRepository = actionTypeRepository;
        this.meetingRepository = meetingRepository;
    }

    // Operation: Get all action results
    public List<ActionResult> getAllActionResults() {
        return actionResultRepository.findAll();
    }

    // Operation: Get a specific action result
    public ActionResult getActionResultById(Long id) {
        return actionResultRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Action Result not found with id: " + id));
    }

    // Operation: Get all action results of a specific meeting
    public List<ActionResult> getActionResultsByMeetingId(Long meetingId) {
        return actionResultRepository.findByMeetingId(meetingId);
    }

    // Operation: Get all action results by filter
    public List<ActionResult> getActionResultsByFilter(ActionResultFilter filter) {
        if (filter.getActionTypeId() != null && filter.getMeetingId() != null) {
            return actionResultRepository.findByActionTypeIdAndMeetingId(filter.getActionTypeId(), filter.getMeetingId());
        }
        if (filter.getActionTypeId() != null) {
            return actionResultRepository.findByActionTypeId(filter.getActionTypeId());
        }
        if (filter.getMeetingId() != null) {
            return actionResultRepository.findByMeetingId(filter.getMeetingId());
        }
        return actionResultRepository.findAll();
    }

    // Operation: Run AI action on a meeting (placeholder)
    public ActionResult runAction(Long meetingId, Long actionTypeId) {
        Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));
        ActionType actionType = actionTypeRepository.findById(actionTypeId)
                .orElseThrow(() -> new RuntimeException("ActionType not found"));

        ActionResult result = new ActionResult();
        result.setMeeting(meeting);
        result.setActionType(actionType);
        result.setResult("[AI processing not implemented yet]");
        result.setCreatedAt(LocalDateTime.now(ZoneOffset.UTC));

        return actionResultRepository.save(result);
    }

    // Operation: Create a new action result
    public ActionResult createActionResult(ActionResultDto dto) {
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new RuntimeException("Meeting not found"));

        ActionType actionType = actionTypeRepository.findById(dto.getActionTypeId())
                .orElseThrow(() -> new RuntimeException("Action Type not found"));

        ActionResult actionResult = new ActionResult();
        actionResult.setMeeting(meeting);
        actionResult.setActionType(actionType);
        actionResult.setResult(dto.getResult());
        actionResult.setCreatedAt(LocalDateTime.now(ZoneOffset.UTC));

        return actionResultRepository.save(actionResult);
    }

    // Operation: Change data of a specific action result
    public ActionResult updateActionResult(Long id, ActionResultDto dto) {
        ActionResult actionResult = actionResultRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Action Result not found"));

        actionResult.setResult(dto.getResult());

        return actionResultRepository.save(actionResult);
    }

    // Operation: Delete a specific action result
    public void deleteActionResult(Long id) {
        if (!actionResultRepository.existsById(id)) {
            throw new RuntimeException("Action Result not found");
        }
        actionResultRepository.deleteById(id);
    }
}