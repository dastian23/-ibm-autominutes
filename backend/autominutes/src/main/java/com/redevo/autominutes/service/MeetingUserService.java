package com.redevo.autominutes.service;

import com.redevo.autominutes.dto.MeetingUserDto;
import com.redevo.autominutes.model.Meeting;
import com.redevo.autominutes.model.MeetingUser;
import com.redevo.autominutes.model.User;
import com.redevo.autominutes.repository.MeetingRepository;
import com.redevo.autominutes.repository.MeetingUserRepository;
import com.redevo.autominutes.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MeetingUserService {
    private final MeetingUserRepository meetingUserRepository;
    private final MeetingRepository meetingRepository;
    private final UserRepository userRepository;

    public  MeetingUserService(MeetingUserRepository meetingUserRepository, MeetingRepository meetingRepository, UserRepository userRepository) {
        this.meetingUserRepository = meetingUserRepository;
        this.meetingRepository = meetingRepository;
        this.userRepository = userRepository;
    }

    // Operation: Get all users form a meeting
    public List<MeetingUser> getAllMeetingUsers() {
        return meetingUserRepository.findAll();
    }

    // Operation: Get a specific association
    public MeetingUser getMeetingUserById(Long id) {
        return meetingUserRepository.findById(id).
                orElseThrow(() -> new RuntimeException("Meeting-User association not found with id: " + id));
    }


    public List<MeetingUser> getParticipantsByMeetingId(Long meetingId) {
        return meetingUserRepository.findByMeetingId(meetingId);
    }

    public List<MeetingUser> getMeetingsByUserId(Long userId)
    {
        return meetingUserRepository.findByUserId(userId);
    }

    // Operation: Attach a user to a meeting
    public MeetingUser addMeetingUser(MeetingUserDto dto) {
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new RuntimeException("Meeting not found with id: " + dto.getMeetingId()));

        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found with id: " + dto.getUserId()));

        MeetingUser meetingUser = new MeetingUser();
        meetingUser.setMeeting(meeting);
        meetingUser.setUser(user);
        meetingUser.setRole(dto.getRole());
        meetingUser.setCreatedAt(LocalDateTime.now());

        return meetingUserRepository.save(meetingUser);
    }

    // Operation: Change the role of a participant
    public MeetingUser updateMeetingUser(Long id, MeetingUserDto dto) {
        MeetingUser meetingUser = meetingUserRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Association not found with id: " + id));

        meetingUser.setRole(dto.getRole());

        return meetingUserRepository.save(meetingUser);
    }

    // Operation: Detach a user from a meeting
    public void deleteMeetingUser(Long id) {
        if (!meetingUserRepository.existsById(id)) {
            throw new RuntimeException("Association not found with id: " + id);
        }
        meetingUserRepository.deleteById(id);
    }

}
