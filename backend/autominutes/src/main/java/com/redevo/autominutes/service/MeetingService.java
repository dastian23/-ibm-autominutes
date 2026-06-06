package com.redevo.autominutes.service;

import com.redevo.autominutes.dto.MeetingDto;
import com.redevo.autominutes.dto.MeetingFilter;
import com.redevo.autominutes.model.Meeting;
import com.redevo.autominutes.repository.ActionResultRepository;
import com.redevo.autominutes.repository.ChatMessageRepository;
import com.redevo.autominutes.repository.MeetingRepository;
import com.redevo.autominutes.repository.MeetingUserRepository;
import com.redevo.autominutes.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.redevo.autominutes.model.MeetingUser;

@Service
public class MeetingService {

    private final MeetingRepository meetingRepository;
    private final UserRepository userRepository;
    private final ActionResultRepository actionResultRepository;
    private final MeetingUserRepository meetingUserRepository;
    private final ChatMessageRepository chatMessageRepository;

    public MeetingService(
        MeetingRepository meetingRepository,
        UserRepository userRepository,
        ActionResultRepository actionResultRepository,
        MeetingUserRepository meetingUserRepository,
        ChatMessageRepository chatMessageRepository
    ) {
        this.meetingRepository = meetingRepository;
        this.userRepository = userRepository;
        this.actionResultRepository = actionResultRepository;
        this.meetingUserRepository = meetingUserRepository;
        this.chatMessageRepository = chatMessageRepository;
    }

    public List<Meeting> getAllMeetings() {
        List<Meeting> meetings = meetingRepository.findAll();
        meetings.forEach(m ->
            m.setParticipantCount(meetingUserRepository.findByMeetingId(m.getId()).size())
        );
        return meetings;
    }

    public Meeting getMeetingById(Long id) {
        Meeting meeting = meetingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Meeting not found with id: " + id));
        meeting.setParticipantCount(meetingUserRepository.findByMeetingId(id).size());
        return meeting;
    }

    public List<Meeting> getMeetingsForUser(Long userId) {
        List<Meeting> meetings = meetingRepository.findByCreatorIdOrParticipant(userId);
        meetings.forEach(m ->
            m.setParticipantCount(meetingUserRepository.findByMeetingId(m.getId()).size())
        );
        return meetings;
    }

    public List<Meeting> getRecentMeetingsForUser(Long userId, int limit) {
        List<Meeting> meetings = meetingRepository.findRecentByUserId(userId, PageRequest.of(0, limit));
        meetings.forEach(m ->
            m.setParticipantCount(meetingUserRepository.findByMeetingId(m.getId()).size())
        );
        return meetings;
    }

    public List<Meeting> getMeetingsByFilter(MeetingFilter filter) {
        Specification<Meeting> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (filter.getTitle() != null && !filter.getTitle().isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("title")),
                    "%" + filter.getTitle().toLowerCase() + "%"));
            }

            if (filter.getCreatorId() != null) {
                predicates.add(cb.equal(root.get("creator").get("id"), filter.getCreatorId()));
            }

            if (filter.getUserId() != null) {
                Predicate creatorPred = cb.equal(root.get("creator").get("id"), filter.getUserId());

                Subquery<Long> subquery = query.subquery(Long.class);
                Root<MeetingUser> muRoot = subquery.from(MeetingUser.class);
                subquery.select(muRoot.get("meeting").get("id"))
                    .where(cb.equal(muRoot.get("user").get("id"), filter.getUserId()));

                predicates.add(cb.or(creatorPred, root.get("id").in(subquery)));
            }

            if (filter.getStartDate() != null && filter.getEndDate() != null) {
                predicates.add(cb.between(root.get("createdAt"),
                    filter.getStartDate(), filter.getEndDate()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort sort = Sort.unsorted();
        if (filter.getSortBy() != null && !filter.getSortBy().isBlank()) {
            Sort.Direction direction = "desc".equalsIgnoreCase(filter.getSortDir())
                ? Sort.Direction.DESC : Sort.Direction.ASC;
            sort = Sort.by(direction, filter.getSortBy());
        }

        List<Meeting> meetings = meetingRepository.findAll(spec, sort);
        meetings.forEach(m ->
            m.setParticipantCount(meetingUserRepository.findByMeetingId(m.getId()).size())
        );
        return meetings;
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
        meeting.setTranscript(dto.getTranscript());

        return meetingRepository.save(meeting);
    }

    @Transactional
    public void deleteMeeting(Long id) {
        if (!meetingRepository.existsById(id)) {
            throw new RuntimeException("Meeting not found with id: " + id);
        }
        actionResultRepository.deleteByMeetingId(id);
        meetingUserRepository.deleteByMeetingId(id);
        chatMessageRepository.deleteByMeetingId(id);
        meetingRepository.deleteById(id);
    }
}
