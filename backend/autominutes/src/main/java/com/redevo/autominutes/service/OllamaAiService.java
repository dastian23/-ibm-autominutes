package com.redevo.autominutes.service;

import com.redevo.autominutes.model.ActionResult;
import com.redevo.autominutes.model.ActionType;
import com.redevo.autominutes.model.CustomActionType;
import com.redevo.autominutes.model.Meeting;
import com.redevo.autominutes.repository.ActionResultRepository;
import com.redevo.autominutes.repository.ActionTypeRepository;
import com.redevo.autominutes.repository.CustomActionTypeRepository;
import com.redevo.autominutes.repository.MeetingRepository;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@ConditionalOnProperty(name = "USE_MOCK_AI", havingValue = "false", matchIfMissing = true)
public class OllamaAiService implements AiService {

    private static final String SYSTEM_TEXT_XML = """
            You are an AI assistant. Your purpose is to analyse meeting transcripts based on action items.
            You shall only do what the action item tells you to, nothing more or less, no intro or outro.
            For each action provided, you will respond with the result in and ONLY in the following XML format:
            <action id="{id}">
            {result}
            </action>
            Do NOT use any other tags. Do NOT add anything outside the action tags.
            """;

    private static final String SYSTEM_TEXT_PLAIN = """
            You are an AI assistant analyzing a meeting transcript.
            Respond in plain text only. No XML tags, no markdown, no preamble, no epilogue.
            Just give a direct, concise answer to the user's instruction based on the transcript.
            """;

    private static final Pattern ACTION_PATTERN =
        Pattern.compile("<action id=\"(\\d+)\">(.*?)</action>", Pattern.DOTALL);

    private final ChatModel chatModel;
    private final ActionResultRepository actionResultRepository;
    private final ActionTypeRepository actionTypeRepository;
    private final CustomActionTypeRepository customActionTypeRepository;
    private final MeetingRepository meetingRepository;

    public OllamaAiService(
        ChatModel chatModel,
        ActionResultRepository actionResultRepository,
        ActionTypeRepository actionTypeRepository,
        CustomActionTypeRepository customActionTypeRepository,
        MeetingRepository meetingRepository
    ) {
        this.chatModel = chatModel;
        this.actionResultRepository = actionResultRepository;
        this.actionTypeRepository = actionTypeRepository;
        this.customActionTypeRepository = customActionTypeRepository;
        this.meetingRepository = meetingRepository;
    }

    @Override
    public void summariseMeeting(Long meetingId) {
        Meeting meeting = meetingRepository.findMeetingById(meetingId);
        List<ActionType> allTypes = actionTypeRepository.findAll();

        if (allTypes.isEmpty()) {
            return;
        }

        Prompt prompt = buildXmlPrompt(meeting.getTranscript(), allTypes);
        ChatResponse response = chatModel.call(prompt);
        String responseText = response.getResult().getOutput().getText();

        Map<Long, String> resultsByActionTypeId = parseResponse(responseText);
        saveResults(meeting, allTypes, resultsByActionTypeId);
    }

    @Override
    public ActionResult runCustomAction(Long meetingId, Long customActionTypeId) {
        Meeting meeting = meetingRepository.findMeetingById(meetingId);
        CustomActionType customType = customActionTypeRepository.findById(customActionTypeId)
            .orElseThrow(() -> new RuntimeException("CustomActionType not found with id: " + customActionTypeId));

        Prompt prompt = buildPlainPrompt(meeting.getTranscript(), customType.getPrompt());
        ChatResponse response = chatModel.call(prompt);
        String responseText = response.getResult().getOutput().getText().trim();

        ActionResult actionResult = new ActionResult();
        actionResult.setMeeting(meeting);
        actionResult.setCustomActionType(customType);
        actionResult.setResult(responseText);
        actionResult.setCreatedAt(LocalDateTime.now(ZoneOffset.UTC));

        return actionResultRepository.save(actionResult);
    }

    private Prompt buildXmlPrompt(String transcript, List<ActionType> actions) {
        String actionList = actions.stream()
            .map(a -> "- id=" + a.getId() + ": " + a.getPrompt())
            .collect(Collectors.joining("\n"));

        String userText = """
            Transcript:
            """ + transcript + """

            Actions:
            """ + actionList;

        return new Prompt(List.of(
            new SystemMessage(SYSTEM_TEXT_XML),
            new UserMessage(userText)
        ));
    }

    private Prompt buildPlainPrompt(String transcript, String userInstruction) {
        String userText = """
            Transcript:
            """ + transcript + """

            Instruction:
            """ + userInstruction;

        return new Prompt(List.of(
            new SystemMessage(SYSTEM_TEXT_PLAIN),
            new UserMessage(userText)
        ));
    }

    private Map<Long, String> parseResponse(String responseText) {
        Map<Long, String> results = new HashMap<>();
        Matcher matcher = ACTION_PATTERN.matcher(responseText);
        while (matcher.find()) {
            Long actionTypeId = Long.parseLong(matcher.group(1));
            String result = matcher.group(2).trim();
            results.put(actionTypeId, result);
        }
        return results;
    }

    private void saveResults(Meeting meeting, List<ActionType> allTypes, Map<Long, String> resultsByActionTypeId) {
        List<ActionResult> existing = actionResultRepository.findByMeetingId(meeting.getId());

        for (ActionType type : allTypes) {
            String resultText = resultsByActionTypeId.get(type.getId());
            if (resultText == null) {
                continue;
            }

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

            target.setResult(resultText);
            actionResultRepository.save(target);
        }
    }
}
