package com.redevo.autominutes.controller;

import com.redevo.autominutes.dto.CustomActionTypeDto;
import com.redevo.autominutes.model.CustomActionType;
import com.redevo.autominutes.service.CustomActionTypeService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/custom-action-types")
public class CustomActionTypeController {

    private final CustomActionTypeService customActionTypeService;

    public CustomActionTypeController(CustomActionTypeService customActionTypeService) {
        this.customActionTypeService = customActionTypeService;
    }

    // GET /api/custom-action-types
    @GetMapping
    public List<CustomActionType> getAllCustomActionTypes() {
        return customActionTypeService.getAllCustomActionTypes();
    }

    // GET /api/custom-action-types/{id}
    @GetMapping("/{id}")
    public CustomActionType getCustomActionTypeById(@PathVariable Long id) {
        return customActionTypeService.getCustomActionTypeById(id);
    }

    // POST /api/custom-action-types
    @PostMapping
    public ResponseEntity<CustomActionType> createCustomActionType(@RequestBody CustomActionTypeDto dto) {
        return new ResponseEntity<>(customActionTypeService.createCustomActionType(dto), HttpStatus.CREATED);
    }

    // PUT or PATCH /api/custom-action-types/{id}
    @PutMapping("/{id}")
    @PatchMapping("/{id}")
    public CustomActionType updateCustomActionType(@PathVariable Long id, @RequestBody CustomActionTypeDto dto) {
        return customActionTypeService.updateCustomActionType(id, dto);
    }

    // DELETE /api/custom-action-types/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCustomActionType(@PathVariable Long id) {
        customActionTypeService.deleteCustomActionType(id);
        return ResponseEntity.noContent().build();
    }

}