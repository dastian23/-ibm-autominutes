package com.redevo.autominutes.repository;

import com.redevo.autominutes.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    List<ChatMessage> findByMeetingIdOrderByCreatedAtAsc(Long meetingId);

    void deleteByMeetingId(Long meetingId);
}
