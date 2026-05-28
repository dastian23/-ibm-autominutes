package com.redevo.autominutes.controller;

import com.redevo.autominutes.dto.ChatMessageDto;
import com.redevo.autominutes.dto.EditMessageDto;
import com.redevo.autominutes.dto.SendMessageDto;
import com.redevo.autominutes.model.ChatMessage;
import com.redevo.autominutes.model.Meeting;
import com.redevo.autominutes.model.User;
import com.redevo.autominutes.repository.ChatMessageRepository;
import com.redevo.autominutes.repository.MeetingRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

@RestController
@RequestMapping("/api/meetings/{meetingId}/chat")
public class ChatController {

    private final ChatMessageRepository chatMessageRepository;
    private final MeetingRepository meetingRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatController(ChatMessageRepository chatMessageRepository,
                          MeetingRepository meetingRepository,
                          SimpMessagingTemplate messagingTemplate) {
        this.chatMessageRepository = chatMessageRepository;
        this.meetingRepository = meetingRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @GetMapping
    public List<ChatMessageDto> getChatHistory(@PathVariable Long meetingId) {
        List<ChatMessage> messages = chatMessageRepository.findByMeetingIdOrderByCreatedAtAsc(meetingId);
        return messages.stream().map(this::toDto).toList();
    }

    @PostMapping
    public ResponseEntity<ChatMessageDto> sendMessage(
            @PathVariable Long meetingId,
            @RequestBody SendMessageDto dto,
            Authentication auth) {
        User sender = (User) auth.getPrincipal();
        Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));

        ChatMessage msg = new ChatMessage();
        msg.setMeeting(meeting);
        msg.setSender(sender);
        msg.setContent(dto.getContent());
        msg.setFileUrl(dto.getFileUrl());
        msg.setFileName(dto.getFileName());
        msg.setFileType(dto.getFileType());
        msg.setReplyToId(dto.getReplyToId());
        msg.setCreatedAt(LocalDateTime.now(ZoneOffset.UTC));
        chatMessageRepository.save(msg);

        ChatMessageDto out = toDto(msg);
        messagingTemplate.convertAndSend("/topic/meetings/" + meetingId, out);
        return ResponseEntity.ok(out);
    }

    @PutMapping("/{messageId}")
    public ResponseEntity<ChatMessageDto> editMessage(
            @PathVariable Long meetingId,
            @PathVariable Long messageId,
            @RequestBody EditMessageDto dto,
            Authentication auth) {
        User sender = (User) auth.getPrincipal();
        ChatMessage msg = chatMessageRepository.findById(messageId)
                .orElseThrow(() -> new RuntimeException("Message not found"));

        if (!msg.getSender().getId().equals(sender.getId())) {
            return ResponseEntity.status(403).build();
        }

        msg.setContent(dto.getContent());
        msg.setEditedAt(LocalDateTime.now(ZoneOffset.UTC));
        chatMessageRepository.save(msg);

        ChatMessageDto out = toDto(msg);
        messagingTemplate.convertAndSend("/topic/meetings/" + meetingId, out);
        return ResponseEntity.ok(out);
    }

    private ChatMessageDto toDto(ChatMessage msg) {
        ChatMessageDto dto = new ChatMessageDto();
        dto.setId(msg.getId());
        dto.setMeetingId(msg.getMeeting().getId());
        dto.setSenderId(msg.getSender().getId());
        dto.setSenderName(msg.getSender().getName());
        dto.setSenderEmail(msg.getSender().getEmail());
        dto.setContent(msg.getContent());
        dto.setFileUrl(msg.getFileUrl());
        dto.setFileName(msg.getFileName());
        dto.setFileType(msg.getFileType());
        dto.setReplyToId(msg.getReplyToId());
        dto.setCreatedAt(msg.getCreatedAt());
        dto.setEditedAt(msg.getEditedAt());

        if (msg.getReplyToId() != null) {
            chatMessageRepository.findById(msg.getReplyToId()).ifPresent(reply -> {
                dto.setReplyToSenderName(reply.getSender().getName());
                String replyText = reply.getContent();
                if (replyText != null && replyText.length() > 100) {
                    replyText = replyText.substring(0, 100) + "…";
                }
                dto.setReplyToContent(replyText);
            });
        }

        return dto;
    }
}
