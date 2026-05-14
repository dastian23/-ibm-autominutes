package com.redevo.autominutes.service;

import com.redevo.autominutes.dto.MeetingDto;
import com.redevo.autominutes.dto.MeetingFilter;
import com.redevo.autominutes.model.Meeting;
import com.redevo.autominutes.repository.MeetingRepository;
import com.redevo.autominutes.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MeetingService {

    private final MeetingRepository meetingRepository;
    private final UserRepository userRepository;

    public  MeetingService(MeetingRepository meetingRepository, UserRepository userRepository) {
        this.meetingRepository = meetingRepository;
        this.userRepository = userRepository;
    }

    // Operation: Get all meetings
    public List<Meeting> getAllMeetings() {
        return meetingRepository.findAll();
    }

    // Operation: Get a specific meeting by id
    public Meeting getMeetingById(Long id) {
        return meetingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Meeting not found with id: " + id));
    }

    // Operation: Get meetings where user is creator or participant
    public List<Meeting> getMeetingsForUser(Long userId) {
        return meetingRepository.findByCreatorIdOrParticipant(userId);
    }

    // Operation: Get meetings by filter
    public List<Meeting> getMeetingsByFilter(MeetingFilter filter)
    {
        if(filter.getTitle() != null)
        {
            return meetingRepository.findByTitle(filter.getTitle());
        }
        if(filter.getCreatorId() != null )
        {
            return meetingRepository.findByCreatorId(filter.getCreatorId());
        }
        if(filter.getStartDate() != null && filter.getEndDate() != null)
        {
            return meetingRepository.findByCreatedAtBetween(filter.getStartDate(), filter.getEndDate());
        }
        return meetingRepository.findAll();
    }
    // Operation: Create a new meeting
    public Meeting createMeeting(MeetingDto meetingDto)
    {
        Meeting meeting = new Meeting();
        meeting.setTitle(meetingDto.getTitle());
        meeting.setDescription(meetingDto.getDescription());
        meeting.setTranscript(meetingDto.getTranscript());
        meeting.setCreatedAt(LocalDateTime.now());

        if (meetingDto.getCreatorId() == null) {
            throw new RuntimeException("Creator ID is required!");
        }

        com.redevo.autominutes.model.User creator = userRepository.findById(meetingDto.getCreatorId())
                .orElseThrow(() -> new RuntimeException("User not found with id: " + meetingDto.getCreatorId()));

        meeting.setCreator(creator);

        return meetingRepository.save(meeting);
    }

    // Operation: Change data of a specific meeting
    public Meeting updateMeeting(Long id, MeetingDto dto)
    {
        Meeting meeting = meetingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Meeting not found with id: " + id));
        meeting.setTitle(dto.getTitle());
        meeting.setDescription(dto.getDescription());

        return meetingRepository.save(meeting);
    }

    // Operation: Delete a specific meeting
    public void deleteMeeting(Long id)
    {
        if(!meetingRepository.existsById(id))
        {
            throw new RuntimeException("Meeting not found with id: " + id);
        }
        meetingRepository.deleteById(id);
    }

}
