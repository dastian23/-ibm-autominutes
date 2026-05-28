package com.redevo.autominutes.model;

import jakarta.persistence.*;

@Entity
@Table(name = "user_card_order", uniqueConstraints = @UniqueConstraint(columnNames = {"meeting_id", "user_id"}))
public class UserCardOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "meeting_id", nullable = false)
    private Long meetingId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "ordered_ids", columnDefinition = "TEXT")
    private String orderedIds;

    public UserCardOrder() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getMeetingId() { return meetingId; }
    public void setMeetingId(Long meetingId) { this.meetingId = meetingId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getOrderedIds() { return orderedIds; }
    public void setOrderedIds(String orderedIds) { this.orderedIds = orderedIds; }
}
