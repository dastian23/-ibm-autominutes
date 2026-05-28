package com.redevo.autominutes.service;

import com.redevo.autominutes.model.ActionResult;
import com.redevo.autominutes.model.ActionType;
import com.redevo.autominutes.model.CustomActionType;
import com.redevo.autominutes.model.Meeting;
import com.redevo.autominutes.repository.ActionResultRepository;
import com.redevo.autominutes.repository.ActionTypeRepository;
import com.redevo.autominutes.repository.CustomActionTypeRepository;
import com.redevo.autominutes.repository.MeetingRepository;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;

@Service
@ConditionalOnProperty(name = "USE_MOCK_AI", havingValue = "true")
public class MockAiService implements AiService {

    private static final String MOCK_RESULT = "[Mock] This is a placeholder result generated without calling the real AI.";
    private static final String MOCK_CUSTOM_RESULT = "[Mock] This is a placeholder plain-text answer to your custom action.";
    private static final String MOCK_SUPER_SUMMARY = "Mock: Meeting summary placeholder.";

    private final ConcurrentHashMap<Long, CompletableFuture<Void>> pendingJobs = new ConcurrentHashMap<>();
    private final ActionResultRepository actionResultRepository;
    private final ActionTypeRepository actionTypeRepository;
    private final CustomActionTypeRepository customActionTypeRepository;
    private final MeetingRepository meetingRepository;

    public MockAiService(
        ActionResultRepository actionResultRepository,
        ActionTypeRepository actionTypeRepository,
        CustomActionTypeRepository customActionTypeRepository,
        MeetingRepository meetingRepository
    ) {
        this.actionResultRepository = actionResultRepository;
        this.actionTypeRepository = actionTypeRepository;
        this.customActionTypeRepository = customActionTypeRepository;
        this.meetingRepository = meetingRepository;
    }

    @Override
    public CompletableFuture<Void> summariseMeetingAsync(Long meetingId) {
        return pendingJobs.computeIfAbsent(meetingId, id ->
            CompletableFuture.runAsync(() -> {
                try {
                    summariseMeeting(id);
                } finally {
                    pendingJobs.remove(id);
                }
            })
        );
    }

    @Override
    public void summariseMeeting(Long meetingId) {
        Meeting meeting = meetingRepository.findMeetingById(meetingId);
        List<ActionType> allTypes = actionTypeRepository.findAll();
        List<ActionResult> existing = actionResultRepository.findByMeetingId(meetingId);

        for (ActionType type : allTypes) {
            ActionResult target = existing.stream()
                .filter(ar -> ar.getActionType() != null && ar.getActionType().getId().equals(type.getId()))
                .findFirst()
                .orElseGet(() -> {
                    ActionResult fresh = new ActionResult();
                    fresh.setMeeting(meeting);
                    fresh.setActionType(type);
                    fresh.setCreatedAt(LocalDateTime.now(ZoneOffset.UTC));
                    return fresh;
                });

            target.setResult(resultFor(type));
            actionResultRepository.save(target);
        }

        String superSummary = actionResultRepository.findByMeetingId(meetingId).stream()
            .filter(ar -> ar.getActionType() != null && "Super-summarize".equals(ar.getActionType().getName()))
            .map(ActionResult::getResult)
            .filter(r -> r != null && !r.isBlank())
            .findFirst()
            .orElse(null);

        if (superSummary != null && (meeting.getDescription() == null || meeting.getDescription().isBlank())) {
            String truncated = superSummary.length() > 50 ? superSummary.substring(0, 50) : superSummary;
            meeting.setDescription(truncated);
            meetingRepository.save(meeting);
        }
    }

    @Override
    public ActionResult runCustomAction(Long meetingId, Long customActionTypeId) {
        Meeting meeting = meetingRepository.findMeetingById(meetingId);
        CustomActionType customType = customActionTypeRepository.findById(customActionTypeId)
            .orElseThrow(() -> new RuntimeException("CustomActionType not found with id: " + customActionTypeId));

        ActionResult result = new ActionResult();
        result.setMeeting(meeting);
        result.setCustomActionType(customType);
        result.setResult(MOCK_CUSTOM_RESULT);
        result.setCreatedAt(LocalDateTime.now(ZoneOffset.UTC));

        return actionResultRepository.save(result);
    }

    private String resultFor(ActionType type) {
        if ("Tasks".equalsIgnoreCase(type.getName())) {
            return """
                <result>
                  <task>
                    <description>Send updated mockups to the design team</description>
                    <assignee>Priya</assignee>
                    <status>TODO</status>
                  </task>
                  <task>
                    <description>Review the API contract before Friday standup</description>
                    <assignee>Marcus</assignee>
                    <status>IN_PROGRESS</status>
                  </task>
                  <task>
                    <description>Schedule follow-up about rate limiting</description>
                    <status>TODO</status>
                  </task>
                </result>
                """;
        }
        if ("Super-summarize".equalsIgnoreCase(type.getName())) {
            return MOCK_SUPER_SUMMARY;
        }
        return MOCK_RESULT;
    }
}
