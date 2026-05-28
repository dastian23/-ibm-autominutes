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
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
@ConditionalOnProperty(name = "USE_MOCK_AI", havingValue = "false", matchIfMissing = true)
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

        if (allTypes.isEmpty()) {
            return;
        }

        List<ActionResult> existing = actionResultRepository.findByMeetingId(meeting.getId());

        List<CompletableFuture<Void>> futures = allTypes.stream()
            .map(type -> CompletableFuture.runAsync(() -> {
                String resultText = runSingleAction(meeting.getTranscript(), type.getPrompt());
                if (resultText == null || resultText.isBlank()) return;
                synchronized (this) {
                    upsertActionResult(meeting, type, resultText, existing);
                }
            }).orTimeout(120, TimeUnit.SECONDS))
            .collect(Collectors.toList());

        CompletableFuture.allOf(futures.toArray(new CompletableFuture[0])).join();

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
