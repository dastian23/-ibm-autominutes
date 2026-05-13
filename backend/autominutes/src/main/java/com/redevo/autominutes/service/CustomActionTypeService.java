package com.redevo.autominutes.service;

import com.redevo.autominutes.dto.CustomActionTypeDto;
import com.redevo.autominutes.model.CustomActionType;
import com.redevo.autominutes.repository.CustomActionTypeRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CustomActionTypeService {

    private final CustomActionTypeRepository customActionTypeRepository;

    public CustomActionTypeService(CustomActionTypeRepository customActionTypeRepository) {
        this.customActionTypeRepository = customActionTypeRepository;
    }

    // Operation: Get all custom action types
    public List<CustomActionType> getAllCustomActionTypes() {
        return customActionTypeRepository.findAll();
    }

    // Operation: Get a specific custom action type
    public CustomActionType getCustomActionTypeById(Long id) {
        return customActionTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("CustomActionType not found with id: " + id));
    }

    // Operation: Create a new custom action type
    public CustomActionType createCustomActionType(CustomActionTypeDto dto) {
        CustomActionType customActionType = new CustomActionType();
        customActionType.setName(dto.getName());
        customActionType.setPrompt(dto.getPrompt());
        customActionType.setCreatedAt(LocalDateTime.now());

        return customActionTypeRepository.save(customActionType);
    }

    // Operation: Change data of a specific custom action type
    public CustomActionType updateCustomActionType(Long id, CustomActionTypeDto dto) {
        CustomActionType customActionType = customActionTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("CustomActionType not found with id: " + id));

        customActionType.setName(dto.getName());
        customActionType.setPrompt(dto.getPrompt());

        return customActionTypeRepository.save(customActionType);
    }

    // Operation: Delete a specific custom action type
    public void deleteCustomActionType(Long id) {
        if (!customActionTypeRepository.existsById(id)) {
            throw new RuntimeException("CustomActionType not found with id: " + id);
        }
        customActionTypeRepository.deleteById(id);
    }
}
