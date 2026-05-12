package com.redevo.autominutes.controller;

import com.redevo.autominutes.dto.MeetingUserDto;
import com.redevo.autominutes.dto.MeetingUserFilter;
import com.redevo.autominutes.model.MeetingUser;
import com.redevo.autominutes.service.MeetingUserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/meeting-users")
public class MeetingUserController {

    private final MeetingUserService meetingUserService;

    public MeetingUserController(MeetingUserService meetingUserService) {
        this.meetingUserService = meetingUserService;
    }

    // GET /api/meeting-users
    @GetMapping
    public List<MeetingUser> getAllMeetingUsers() {
        return meetingUserService.getAllMeetingUsers();
    }

    // GET /api/meeting-users/{id}
    @GetMapping("/{id}")
    public MeetingUser getMeetingUserById(@PathVariable Long id) {
        return meetingUserService.getMeetingUserById(id);
    }

    // GET /api/meeting-users/filter?meetingId=1&userId=5&role=PRESENTER
    @GetMapping("/filter")
    public List<MeetingUser> getMeetingUsersByFilter(MeetingUserFilter filter) {
        return meetingUserService.getMeetingUsersByFilter(filter);
    }

    // POST /api/meeting-users
    @PostMapping
    public ResponseEntity<MeetingUser> addMeetingUser(@RequestBody MeetingUserDto dto) {
        return new ResponseEntity<>(meetingUserService.addMeetingUser(dto), HttpStatus.CREATED);
    }

    // PUT /api/meeting-users/{id}
    @PutMapping("/{id}")
    public MeetingUser updateMeetingUser(@PathVariable Long id, @RequestBody MeetingUserDto dto) {
        return meetingUserService.updateMeetingUser(id, dto);
    }

    // DELETE /api/meeting-users/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMeetingUser(@PathVariable Long id) {
        meetingUserService.deleteMeetingUser(id);
        return ResponseEntity.noContent().build();
    }
}