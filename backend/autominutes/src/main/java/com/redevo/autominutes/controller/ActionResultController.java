package com.redevo.autominutes.controller;

import com.redevo.autominutes.dto.ActionResultDto;
import com.redevo.autominutes.dto.ActionResultFilter;
import com.redevo.autominutes.model.ActionResult;
import com.redevo.autominutes.service.ActionResultService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/action-results")
public class ActionResultController {

    private final ActionResultService actionResultService;

    public ActionResultController(ActionResultService actionResultService) {
        this.actionResultService = actionResultService;
    }

    // GET /api/action-results
    @GetMapping
    public List<ActionResult> getAllActionResults() {
        return actionResultService.getAllActionResults();
    }

    // GET /api/action-results/{id}
    @GetMapping("/{id}")
    public ActionResult getActionResultById(@PathVariable Long id) {
        return actionResultService.getActionResultById(id);
    }

    // GET /api/action-results/meeting/{meetingId}
    @GetMapping("/meeting/{meetingId}")
    public List<ActionResult> getActionResultsByMeetingId(@PathVariable Long meetingId) {
        return actionResultService.getActionResultsByMeetingId(meetingId);
    }

    // GET /api/action-results/filter?actionTypeId=1&meetingId=1
    @GetMapping("/filter")
    public List<ActionResult> getActionResultsByFilter(ActionResultFilter filter) {
        return actionResultService.getActionResultsByFilter(filter);
    }

    // POST /api/action-results
    @PostMapping
    public ResponseEntity<ActionResult> createActionResult(@RequestBody ActionResultDto dto) {
        return new ResponseEntity<>(actionResultService.createActionResult(dto), HttpStatus.CREATED);
    }

    // POST /api/meetings/{meetingId}/action-results?action_type_id=X
    @PostMapping("/api/meetings/{meetingId}/action-results")
    public ResponseEntity<ActionResult> runAction(
        @PathVariable Long meetingId,
        @RequestParam("action_type_id") Long actionTypeId
    ) {
        ActionResult result = actionResultService.runAction(meetingId, actionTypeId);
        return new ResponseEntity<>(result, HttpStatus.CREATED);
    }

    // PUT or PATCH /api/action-results/{id}
    @PutMapping("/{id}")
    @PatchMapping("/{id}")
    public ActionResult updateActionResult(@PathVariable Long id, @RequestBody ActionResultDto dto) {
        return actionResultService.updateActionResult(id, dto);
    }

    // DELETE /api/action-results/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteActionResult(@PathVariable Long id) {
        actionResultService.deleteActionResult(id);
        return ResponseEntity.noContent().build();
    }
}