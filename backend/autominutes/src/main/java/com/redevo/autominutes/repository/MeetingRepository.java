package com.redevo.autominutes.repository;

import com.redevo.autominutes.model.Meeting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Pageable;

public interface MeetingRepository extends JpaRepository<Meeting, Long>, JpaSpecificationExecutor<Meeting>  {
    List<Meeting> findByTitle(String title);

    List<Meeting> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    List<Meeting> findByCreatorId(Long creatorId);

    @Query("SELECT DISTINCT m FROM Meeting m " +
           "LEFT JOIN MeetingUser mu ON mu.meeting = m " +
           "WHERE m.creator.id = :userId OR mu.user.id = :userId")
    List<Meeting> findByCreatorIdOrParticipant(@Param("userId") Long userId);

    Meeting findMeetingById(Long meetingId);

    @Query("SELECT DISTINCT m FROM Meeting m " +
           "LEFT JOIN MeetingUser mu ON mu.meeting = m " +
           "WHERE m.creator.id = :userId OR mu.user.id = :userId " +
           "ORDER BY m.createdAt DESC")
    List<Meeting> findRecentByUserId(@Param("userId") Long userId, Pageable pageable);
}
