package com.redevo.autominutes.repository;

import com.redevo.autominutes.model.ActionResult;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ActionResultRepository extends JpaRepository<ActionResult, Long> {
    List<ActionResult> findByMeetingId(Long meetingId);

    List<ActionResult> findByActionTypeId(Long actionTypeId);
    List<ActionResult> findByActionTypeIdAndMeetingId(Long actionTypeId, Long meetingId);

    void deleteByMeetingId(Long meetingId);
}
