package com.redevo.autominutes.controller;

import com.redevo.autominutes.dto.CustomActionRequestDto;
import com.redevo.autominutes.dto.CustomActionTypeDto;
import com.redevo.autominutes.dto.MeetingDto;
import com.redevo.autominutes.dto.MeetingFilter;
import com.redevo.autominutes.model.ActionResult;
import com.redevo.autominutes.model.CustomActionType;
import com.redevo.autominutes.model.Meeting;
import com.redevo.autominutes.model.MeetingUser;
import com.redevo.autominutes.repository.MeetingRepository;
import com.redevo.autominutes.service.ActionResultService;
import com.redevo.autominutes.service.AiService;
import com.redevo.autominutes.service.CustomActionTypeService;
import com.redevo.autominutes.service.MeetingService;
import com.redevo.autominutes.service.MeetingUserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/meetings")
public class MeetingController {

    private final MeetingService meetingService;
    private final MeetingUserService meetingUserService;
    private final AiService aiService;
    private final CustomActionTypeService customActionTypeService;
    private final MeetingRepository meetingRepository;
    private final ActionResultService actionResultService;

    public MeetingController(MeetingService meetingService, MeetingUserService meetingUserService, MeetingRepository meetingRepository, AiService aiService, CustomActionTypeService customActionTypeService, ActionResultService actionResultService) {
        this.meetingService = meetingService;
        this.meetingUserService = meetingUserService;
        this.meetingRepository = meetingRepository;
        this.aiService = aiService;
        this.customActionTypeService = customActionTypeService;
        this.actionResultService = actionResultService;
    }

    // GET /api/meetings?userId=X (optional filter by user)
    @GetMapping
    public List<Meeting> getAllMeetings(@RequestParam(required = false) Long userId) {
        if (userId == null) {
            return meetingService.getAllMeetings();
        }
        return meetingService.getMeetingsForUser(userId);
    }

    // GET /api/meetings/{id}
    @GetMapping("/{id}")
    public Meeting getMeetingById(@PathVariable Long id) {
        return meetingService.getMeetingById(id);
    }

    // GET /api/meetings/filter?
    @GetMapping("/filter")
    public List<Meeting> getMeetingsByFilter(MeetingFilter filter) {
        return meetingService.getMeetingsByFilter(filter);
    }

    // POST /api/meetings?creatorId=X
    @PostMapping
    public ResponseEntity<Meeting> createMeeting(
        @RequestParam Long creatorId,
        @RequestBody MeetingDto dto
    ) {
        dto.setCreatorId(creatorId);
        return new ResponseEntity<>(meetingService.createMeeting(dto), HttpStatus.CREATED);
    }

    // GET /api/meetings/recent/{userId}?limit=5
    @GetMapping("/recent/{userId}")
    public List<Meeting> getRecentMeetings(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "5") int limit) {
        return meetingService.getRecentMeetingsForUser(userId, limit);
    }

    // PUT or PATCH /api/meetings/{id}
    @PutMapping("/{id}")
    @PatchMapping("/{id}")
    public Meeting updateMeeting(@PathVariable Long id, @RequestBody MeetingDto dto) {
        return meetingService.updateMeeting(id, dto);
    }

    // GET /api/meetings/{id}/users
    @GetMapping("/{id}/users")
    public List<MeetingUser> getMeetingParticipants(@PathVariable Long id) {
        return meetingUserService.getParticipantsByMeetingId(id);
    }

    // DELETE /api/meetings/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMeeting(@PathVariable Long id) {
        meetingService.deleteMeeting(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/summarise")
    public ResponseEntity<Void> summariseMeeting(@PathVariable Long id) {
        aiService.summariseMeeting(id);
        return ResponseEntity.accepted().build();
    }

    @GetMapping("/{id}/summarise/stream")
    public SseEmitter streamSummarise(@PathVariable Long id,
        @RequestParam(defaultValue = "false") boolean force) {
        SseEmitter emitter = new SseEmitter(300_000L);

        CompletableFuture<Void> future;

        if (force) {
            future = aiService.forceSummariseMeetingAsync(id);
        } else {
            var existing = actionResultService.getActionResultsByMeetingId(id);
            boolean allFilled = existing.size() > 0 && existing.stream()
                .allMatch(r -> r.getResult() != null && !r.getResult().isBlank());

            if (allFilled) {
                try {
                    emitter.send(existing);
                    emitter.complete();
                } catch (IOException e) {
                    emitter.completeWithError(e);
                }
                return emitter;
            }

            future = aiService.summariseMeetingAsync(id);
        }

        future.whenComplete((result, ex) -> {
            try {
                if (ex != null) {
                    emitter.completeWithError(ex);
                } else {
                    var results = actionResultService.getActionResultsByMeetingId(id);
                    emitter.send(results);
                    emitter.complete();
                }
            } catch (IOException e) {
                emitter.completeWithError(e);
            }
        });

        ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor(r -> {
            Thread t = new Thread(r, "sse-keepalive-" + id);
            t.setDaemon(true);
            return t;
        });

        scheduler.scheduleAtFixedRate(() -> {
            try {
                emitter.send(SseEmitter.event().comment(""));
            } catch (IOException e) {
                scheduler.shutdown();
            }
        }, 10, 10, TimeUnit.SECONDS);

        emitter.onCompletion(scheduler::shutdown);
        emitter.onTimeout(() -> {
            future.cancel(true);
            scheduler.shutdown();
        });

        return emitter;
    }

    // POST /api/meetings/{id}/custom-actions
    @PostMapping("/{id}/custom-actions")
    public ResponseEntity<ActionResult> runCustomAction(
        @PathVariable Long id,
        @RequestBody CustomActionRequestDto request
    ) {
        CustomActionTypeDto dto = new CustomActionTypeDto(request.getName(), request.getPrompt());
        CustomActionType created = customActionTypeService.createCustomActionType(dto);
        ActionResult result = aiService.runCustomAction(id, created.getId());
        return new ResponseEntity<>(result, HttpStatus.CREATED);
    }
}