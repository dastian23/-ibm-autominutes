package com.redevo.autominutes.repository;

import com.redevo.autominutes.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {

    List<User> findByStatus(String status);

    List<User> findByIsAdmin(Boolean admin);

    List<User> findByEmail(String email);
}