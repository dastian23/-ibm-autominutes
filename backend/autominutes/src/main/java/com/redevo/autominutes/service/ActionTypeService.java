package com.redevo.autominutes.service;

import com.redevo.autominutes.dto.ActionTypeDto;
import com.redevo.autominutes.model.ActionType;
import com.redevo.autominutes.repository.ActionTypeRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ActionTypeService {
    private final ActionTypeRepository actionTypeRepository;

    public ActionTypeService(ActionTypeRepository actionTypeRepository) {
        this.actionTypeRepository = actionTypeRepository;
    }

    // Operation: Get all action types
    public List<ActionType> getAllActionTypes() {
        return actionTypeRepository.findAll();
    }

    // Operation: Get a specific action type
    public ActionType getActionTypeById(Long id) {
        return actionTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("ActionType not found with id: " + id));
    }

    // Operation: Create a new action type
    public ActionType createActionType(ActionTypeDto dto) {
        List<ActionType> existing = actionTypeRepository.findByName(dto.getName());
        if (!existing.isEmpty()) {
            throw new RuntimeException("ActionType with name '" + dto.getName() + "' already exists!");
        }

        ActionType actionType = new ActionType();
        actionType.setName(dto.getName());
        actionType.setPrompt(dto.getPrompt());
        actionType.setCreatedAt(LocalDateTime.now());

        return actionTypeRepository.save(actionType);
    }

    // Operation: Change data of a specific action type
    public ActionType updateActionType(Long id, ActionTypeDto dto) {
        ActionType actionType = actionTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("ActionType not found with id: " + id));

        actionType.setName(dto.getName());
        actionType.setPrompt(dto.getPrompt());

        return actionTypeRepository.save(actionType);
    }

    // Operation: Delete a specific action type
    public void deleteActionType(Long id) {
        if (!actionTypeRepository.existsById(id)) {
            throw new RuntimeException("ActionType not found with id: " + id);
        }
        actionTypeRepository.deleteById(id);
    }

}
