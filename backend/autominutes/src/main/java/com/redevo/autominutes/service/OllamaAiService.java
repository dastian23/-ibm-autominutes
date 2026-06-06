package com.redevo.autominutes.service;

import com.redevo.autominutes.model.ActionResult;
import com.redevo.autominutes.model.ActionType;
import com.redevo.autominutes.model.CustomActionType;
import com.redevo.autominutes.model.Meeting;
import com.redevo.autominutes.model.MeetingUser;
import com.redevo.autominutes.repository.ActionResultRepository;
import com.redevo.autominutes.repository.ActionTypeRepository;
import com.redevo.autominutes.repository.CustomActionTypeRepository;
import com.redevo.autominutes.repository.MeetingRepository;
import com.redevo.autominutes.repository.MeetingUserRepository;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OllamaAiService implements AiService {

    private static final String SYSTEM_TEXT_ACTION = """
            You are an AI assistant analysing a meeting transcript.
            You will be given a transcript and a single instruction. Follow the instruction EXACTLY.
            Respond ONLY with the content the instruction asks for. No preamble, no epilogue, no markdown.
            If the instruction asks for XML, respond ONLY with that XML and nothing else.
            """;

    private static final String SYSTEM_TEXT_PLAIN = """
            You are an AI assistant analyzing a meeting transcript.
            Respond in plain text only. No XML tags, no markdown, no preamble, no epilogue.
            Just give a direct, concise answer to the user's instruction based on the transcript.
            """;

    private final ConcurrentHashMap<Long, CompletableFuture<Void>> pendingJobs = new ConcurrentHashMap<>();
    private final ChatModel chatModel;
    private final ActionResultRepository actionResultRepository;
    private final ActionTypeRepository actionTypeRepository;
    private final CustomActionTypeRepository customActionTypeRepository;
    private final MeetingRepository meetingRepository;
    private final MeetingUserRepository meetingUserRepository;

    public OllamaAiService(
        ChatModel chatModel,
        ActionResultRepository actionResultRepository,
        ActionTypeRepository actionTypeRepository,
        CustomActionTypeRepository customActionTypeRepository,
        MeetingRepository meetingRepository,
        MeetingUserRepository meetingUserRepository
    ) {
        this.chatModel = chatModel;
        this.actionResultRepository = actionResultRepository;
        this.actionTypeRepository = actionTypeRepository;
        this.customActionTypeRepository = customActionTypeRepository;
        this.meetingRepository = meetingRepository;
        this.meetingUserRepository = meetingUserRepository;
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
    @Transactional
    public CompletableFuture<Void> forceSummariseMeetingAsync(Long meetingId) {
        CompletableFuture<Void> existing = pendingJobs.remove(meetingId);
        if (existing != null) {
            existing.cancel(true);
        }
        actionResultRepository.deleteByMeetingId(meetingId);
        meetingUserRepository.deleteByMeetingId(meetingId);
        meetingRepository.findById(meetingId).ifPresent(m -> {
            m.setDescription(null);
            meetingRepository.save(m);
        });
        return summariseMeetingAsync(meetingId);
    }

    @Override
    public void summariseMeeting(Long meetingId) {
        Meeting meeting = meetingRepository.findMeetingById(meetingId);
        List<ActionType> allTypes = actionTypeRepository.findAll();

        if (allTypes.isEmpty()) {
            return;
        }

        List<ActionResult> existing = actionResultRepository.findByMeetingId(meeting.getId());

        for (ActionType type : allTypes) {
            String resultText = runSingleAction(meeting.getTranscript(), type.getPrompt());
            if (resultText == null || resultText.isBlank()) continue;
            upsertActionResult(meeting, type, resultText, existing);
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

        extractRolesFromResult(meeting);
    }

    private void extractRolesFromResult(Meeting meeting) {
        try {
            List<ActionResult> results = actionResultRepository.findByMeetingId(meeting.getId());
            String xml = results.stream()
                .filter(ar -> ar.getActionType() != null && "Extract Roles".equals(ar.getActionType().getName()))
                .map(ActionResult::getResult)
                .filter(r -> r != null && !r.isBlank())
                .findFirst()
                .orElse(null);
            if (xml == null) return;

            List<MeetingUser> participants = meetingUserRepository.findByMeetingId(meeting.getId());
            if (participants.isEmpty()) return;

            String lowerXml = xml.toLowerCase();
            int idx = 0;
            while (true) {
                int nameStart = lowerXml.indexOf("<name>", idx);
                if (nameStart < 0) break;
                int nameEnd = lowerXml.indexOf("</name>", nameStart);
                if (nameEnd < 0) break;
                String extractedName = xml.substring(nameStart + 6, nameEnd).trim();

                int roleStart = lowerXml.indexOf("<role>", nameEnd);
                if (roleStart < 0) break;
                int roleEnd = lowerXml.indexOf("</role>", roleStart);
                if (roleEnd < 0) break;
                String extractedRole = xml.substring(roleStart + 6, roleEnd).trim();

                idx = roleEnd + 7;

                if (extractedName.isEmpty() || extractedRole.isEmpty()) continue;

                for (MeetingUser mu : participants) {
                    if (mu.getUser() == null) continue;
                    String userName = mu.getUser().getName();
                    if (userName == null) continue;
                    if (userName.equalsIgnoreCase(extractedName)) {
                        mu.setRole(extractedRole);
                        meetingUserRepository.save(mu);
                        break;
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("[Ollama] Failed to extract roles: " + e.getMessage());
        }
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

    private String runSingleAction(String transcript, String instruction) {
        try {
            Prompt prompt = buildSingleActionPrompt(transcript, instruction);
            ChatResponse response = chatModel.call(prompt);
            return response.getResult().getOutput().getText().trim();
        } catch (Exception e) {
            System.err.println("[Ollama] Failed to process action: " + e.getMessage());
            return null;
        }
    }

    private void upsertActionResult(
        Meeting meeting,
        ActionType type,
        String resultText,
        List<ActionResult> existing
    ) {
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

    private Prompt buildSingleActionPrompt(String transcript, String instruction) {
        String userText = """
            Transcript:
            """ + transcript + """

            Instruction:
            """ + instruction;

        return new Prompt(List.of(
            new SystemMessage(SYSTEM_TEXT_ACTION),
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
}
