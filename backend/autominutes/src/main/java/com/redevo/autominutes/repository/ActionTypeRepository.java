package com.redevo.autominutes.repository;

import com.redevo.autominutes.model.ActionType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ActionTypeRepository extends JpaRepository<ActionType, Long> {
    List<ActionType> findByName(String name);
}
