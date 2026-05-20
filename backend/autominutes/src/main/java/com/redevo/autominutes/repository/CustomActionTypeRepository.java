package com.redevo.autominutes.repository;

import com.redevo.autominutes.model.ActionType;
import com.redevo.autominutes.model.CustomActionType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CustomActionTypeRepository extends JpaRepository<CustomActionType, Long> {
    List<CustomActionType> findByName(String name);
    CustomActionType findCustomActionTypeById(Long Id);
}
