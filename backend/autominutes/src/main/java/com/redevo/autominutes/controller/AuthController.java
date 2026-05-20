package com.redevo.autominutes.controller;

import com.redevo.autominutes.dto.LoginDto;
import com.redevo.autominutes.dto.LoginResponseDto;
import com.redevo.autominutes.model.User;
import com.redevo.autominutes.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;

    public AuthController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // POST /api/auth/login
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginDto dto) {
        List<User> users = userRepository.findByEmail(dto.getEmail());
        if (users.isEmpty()) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }
        User user = users.get(0);
        if (!user.getPassword().equals(dto.getPassword())) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }
        return ResponseEntity.ok(new LoginResponseDto(user));
    }
}
