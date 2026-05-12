package com.redevo.autominutes.controller;

import com.redevo.autominutes.dto.MeetingDto;
import com.redevo.autominutes.dto.MeetingFilter;
import com.redevo.autominutes.model.Meeting;
import com.redevo.autominutes.service.MeetingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/meetings")
public class MeetingController {

    private final MeetingService meetingService;

    public MeetingController(MeetingService meetingService) {
        this.meetingService = meetingService;
    }

    // GET /api/meetings
    @GetMapping
    public List<Meeting> getAllMeetings() {
        return meetingService.getAllMeetings();
    }

    // GET /api/meetings/filter?
    @GetMapping("/filter")
    public List<Meeting> getMeetingsByFilter(MeetingFilter filter) {
        return meetingService.getMeetingsByFilter(filter);
    }

    // POST /api/meetings
    @PostMapping
    public ResponseEntity<Meeting> createMeeting(@RequestBody MeetingDto dto) {
        return new ResponseEntity<>(meetingService.createMeeting(dto), HttpStatus.CREATED);
    }

    // PUT /api/meetings/{id}
    @PutMapping("/{id}")
    public Meeting updateMeeting(@PathVariable Long id, @RequestBody MeetingDto dto) {
        return meetingService.updateMeeting(id, dto);
    }

    // DELETE /api/meetings/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMeeting(@PathVariable Long id) {
        meetingService.deleteMeeting(id);
        return ResponseEntity.noContent().build();
    }
}