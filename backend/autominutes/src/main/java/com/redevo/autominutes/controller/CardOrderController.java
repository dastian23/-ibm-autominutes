package com.redevo.autominutes.controller;

import com.redevo.autominutes.model.User;
import com.redevo.autominutes.model.UserCardOrder;
import com.redevo.autominutes.repository.UserCardOrderRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/meetings/{meetingId}/card-order")
public class CardOrderController {

    private final UserCardOrderRepository repository;

    public CardOrderController(UserCardOrderRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<?> getOrder(
            @PathVariable Long meetingId,
            Authentication auth) {
        User user = (User) auth.getPrincipal();
        return repository.findByMeetingIdAndUserId(meetingId, user.getId())
                .map(order -> ResponseEntity.ok(Map.of("orderedIds", order.getOrderedIds())))
                .orElse(ResponseEntity.ok(Map.of("orderedIds", "")));
    }

    @PutMapping
    public ResponseEntity<?> saveOrder(
            @PathVariable Long meetingId,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        User user = (User) auth.getPrincipal();
        String orderedIds = body.get("orderedIds");
        UserCardOrder order = repository.findByMeetingIdAndUserId(meetingId, user.getId())
                .orElseGet(() -> {
                    UserCardOrder o = new UserCardOrder();
                    o.setMeetingId(meetingId);
                    o.setUserId(user.getId());
                    return o;
                });
        order.setOrderedIds(orderedIds);
        repository.save(order);
        return ResponseEntity.ok(Map.of("orderedIds", orderedIds));
    }
}
