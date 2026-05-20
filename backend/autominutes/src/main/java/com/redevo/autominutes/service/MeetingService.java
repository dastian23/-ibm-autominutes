package com.redevo.autominutes.service;

import com.redevo.autominutes.dto.MeetingDto;
import com.redevo.autominutes.dto.MeetingFilter;
import com.redevo.autominutes.model.Meeting;
import com.redevo.autominutes.repository.ActionResultRepository;
import com.redevo.autominutes.repository.MeetingRepository;
import com.redevo.autominutes.repository.MeetingUserRepository;
import com.redevo.autominutes.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MeetingService {

    private final MeetingRepository meetingRepository;
    private final UserRepository userRepository;
    private final ActionResultRepository actionResultRepository;
    private final MeetingUserRepository meetingUserRepository;

    public MeetingService(
        MeetingRepository meetingRepository,
        UserRepository userRepository,
        ActionResultRepository actionResultRepository,
        MeetingUserRepository meetingUserRepository
    ) {
        this.meetingRepository = meetingRepository;
        this.userRepository = userRepository;
        this.actionResultRepository = actionResultRepository;
        this.meetingUserRepository = meetingUserRepository;
    }

    public List<Meeting> getAllMeetings() {
        return meetingRepository.findAll();
    }

    public Meeting getMeetingById(Long id) {
        return meetingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Meeting not found with id: " + id));
    }

    public List<Meeting> getMeetingsForUser(Long userId) {
        return meetingRepository.findByCreatorIdOrParticipant(userId);
    }

    public List<Meeting> getMeetingsByFilter(MeetingFilter filter) {
        if (filter.getTitle() != null) {
            return meetingRepository.findByTitle(filter.getTitle());
        }
        if (filter.getCreatorId() != null) {
            return meetingRepository.findByCreatorId(filter.getCreatorId());
        }
        if (filter.getStartDate() != null && filter.getEndDate() != null) {
            return meetingRepository.findByCreatedAtBetween(filter.getStartDate(), filter.getEndDate());
        }
        return meetingRepository.findAll();
    }

    public Meeting createMeeting(MeetingDto meetingDto) {
        if (meetingDto.getCreatorId() == null) {
            throw new RuntimeException("Creator ID is required!");
        }

        com.redevo.autominutes.model.User creator = userRepository.findById(meetingDto.getCreatorId())
                .orElseThrow(() -> new RuntimeException("User not found with id: " + meetingDto.getCreatorId()));

        Meeting meeting = new Meeting();
        meeting.setTitle(meetingDto.getTitle());
        meeting.setDescription(meetingDto.getDescription());
        meeting.setTranscript(meetingDto.getTranscript());
        meeting.setCreator(creator);
        meeting.setCreatedAt(LocalDateTime.now());

        return meetingRepository.save(meeting);
    }

    public Meeting updateMeeting(Long id, MeetingDto dto) {
        Meeting meeting = meetingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Meeting not found with id: " + id));
        meeting.setTitle(dto.getTitle());
        meeting.setDescription(dto.getDescription());

        return meetingRepository.save(meeting);
    }

    @Transactional
    public void deleteMeeting(Long id) {
        if (!meetingRepository.existsById(id)) {
            throw new RuntimeException("Meeting not found with id: " + id);
        }
        actionResultRepository.deleteByMeetingId(id);
        meetingUserRepository.deleteByMeetingId(id);
        meetingRepository.deleteById(id);
    }
}
