package com.redevo.autominutes.repository;

import com.redevo.autominutes.model.MeetingUser;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.List;
import java.util.Optional;

public interface MeetingUserRepository extends JpaRepository<MeetingUser, Long> {
    List<MeetingUser> findByMeetingId(Long meetingId);

    List<MeetingUser> findByUserId(Long userId);

    Optional<MeetingUser> findByMeetingIdAndUserId(Long meetingId, Long userId);

    void deleteByMeetingId(Long meetingId);
}
