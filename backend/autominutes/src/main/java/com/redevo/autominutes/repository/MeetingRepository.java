package com.redevo.autominutes.repository;

import com.redevo.autominutes.model.Meeting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface MeetingRepository extends JpaRepository<Meeting, Long>  {
    List<Meeting> findByTitle(String title);

    List<Meeting> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    List<Meeting> findByCreatorId(Long creatorId);


}
