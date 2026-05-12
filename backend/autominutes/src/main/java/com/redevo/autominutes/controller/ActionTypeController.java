package com.redevo.autominutes.controller;

import com.redevo.autominutes.dto.ActionTypeDto;
import com.redevo.autominutes.dto.ActionTypeFilter;
import com.redevo.autominutes.model.ActionType;
import com.redevo.autominutes.service.ActionTypeService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/action-types")
public class ActionTypeController {

    private final ActionTypeService actionTypeService;

    public ActionTypeController(ActionTypeService actionTypeService) {
        this.actionTypeService = actionTypeService;
    }

    // GET /api/action-types
    @GetMapping
    public List<ActionType> getAllActionTypes() {
        return actionTypeService.getAllActionTypes();
    }

    // GET /api/action-types/{id}
    @GetMapping("/{id}")
    public ActionType getActionTypeById(@PathVariable Long id) {
        return actionTypeService.getActionTypeById(id);
    }

    // GET /api/action-types/filter?name=summarize&prompt=meeting
    @GetMapping("/filter")
    public List<ActionType> getActionTypesByFilter(ActionTypeFilter filter) {
        return actionTypeService.getActionTypesByFilter(filter);
    }

    // POST /api/action-types
    @PostMapping
    public ResponseEntity<ActionType> createActionType(@RequestBody ActionTypeDto dto) {
        return new ResponseEntity<>(actionTypeService.createActionType(dto), HttpStatus.CREATED);
    }

    // PUT /api/action-types/{id}
    @PutMapping("/{id}")
    public ActionType updateActionType(@PathVariable Long id, @RequestBody ActionTypeDto dto) {
        return actionTypeService.updateActionType(id, dto);
    }

    // DELETE /api/action-types/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteActionType(@PathVariable Long id) {
        actionTypeService.deleteActionType(id);
        return ResponseEntity.noContent().build();
    }

}