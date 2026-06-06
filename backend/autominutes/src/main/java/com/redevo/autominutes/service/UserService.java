package com.redevo.autominutes.service;

import com.redevo.autominutes.dto.UserDto;
import com.redevo.autominutes.dto.UserFilter;
import com.redevo.autominutes.model.User;
import com.redevo.autominutes.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Operation: Get all users
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // Operation: Get all users by filter
    public List<User> getUsersByFilter(UserFilter filter) {
        if (filter.getStatus() != null) {
            return userRepository.findByStatus(filter.getStatus());
        }
        if (filter.getIsAdmin() != null) {
            return userRepository.findByAdmin(filter.getIsAdmin());
        }
        return userRepository.findAll();
    }

    // Operation: Create a new user
    public User createUser(UserDto dto) {
        User user = new User();
        user.setName(dto.getName());
        user.setEmail(dto.getEmail());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setIsAdmin(dto.getAdmin());
        user.setStatus(dto.getStatus());
        return userRepository.save(user);
    }

    // Operation: Change data of a specific user
    public User updateUser(Long id, UserDto dto) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found: " + id));
        user.setName(dto.getName());
        user.setEmail(dto.getEmail());
        if (dto.getPassword() != null && !dto.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(dto.getPassword()));
        }
        user.setIsAdmin(dto.getAdmin());
        user.setStatus(dto.getStatus());
        return userRepository.save(user);
    }

    public User updateProfile(Long id, String name) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found: " + id));
        if (name != null && !name.isBlank()) {
            user.setName(name);
        }
        return userRepository.save(user);
    }

    // Operation: Delete a specific user
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new RuntimeException("User not found: " + id);
        }
        userRepository.deleteById(id);
    }
}