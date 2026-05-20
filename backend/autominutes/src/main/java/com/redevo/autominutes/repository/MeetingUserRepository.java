package com.redevo.autominutes.repository;

import com.redevo.autominutes.model.MeetingUser;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.List;

public interface MeetingUserRepository extends JpaRepository<MeetingUser, Long> {
    List<MeetingUser> findByMeetingId(Long meetingId);

    List<MeetingUser> findByUserId(Long userId);

    void deleteByMeetingId(Long meetingId);
}
