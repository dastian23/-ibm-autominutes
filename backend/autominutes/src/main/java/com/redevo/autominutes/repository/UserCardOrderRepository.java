package com.redevo.autominutes.repository;

import com.redevo.autominutes.model.UserCardOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserCardOrderRepository extends JpaRepository<UserCardOrder, Long> {
    Optional<UserCardOrder> findByMeetingIdAndUserId(Long meetingId, Long userId);
}
