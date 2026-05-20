package com.redevo.autominutes.controller;

import com.redevo.autominutes.dto.MeetingDto;
import com.redevo.autominutes.dto.MeetingFilter;
import com.redevo.autominutes.model.Meeting;
import com.redevo.autominutes.model.MeetingUser;
import com.redevo.autominutes.repository.MeetingRepository;
import com.redevo.autominutes.service.AiService;
import com.redevo.autominutes.service.MeetingService;
import com.redevo.autominutes.service.MeetingUserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/meetings")
public class MeetingController {

    private final MeetingService meetingService;
    private final MeetingUserService meetingUserService;
    private final AiService aiService;
    private final MeetingRepository meetingRepository;

    public MeetingController(MeetingService meetingService, MeetingUserService meetingUserService, MeetingRepository meetingRepository, AiService aiService) {
        this.meetingService = meetingService;
        this.meetingUserService = meetingUserService;
        this.meetingRepository = meetingRepository;
        this.aiService = aiService;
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
}