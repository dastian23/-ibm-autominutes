package com.redevo.autominutes.controller;

import com.redevo.autominutes.dto.UpdateProfileDto;
import com.redevo.autominutes.dto.UserDto;
import com.redevo.autominutes.dto.UserFilter;
import com.redevo.autominutes.model.User;
import com.redevo.autominutes.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // GET /api/users
    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    // GET /api/users/filter?status=active&isAdmin=true
    @GetMapping("/filter")
    public List<User> getUsersByFilter(UserFilter filter) {
        return userService.getUsersByFilter(filter);
    }

    // POST /api/users
    @PostMapping
    public ResponseEntity<User> createUser(@RequestBody UserDto dto) {
        return new ResponseEntity<>(userService.createUser(dto), HttpStatus.CREATED);
    }

    // PUT or PATCH /api/users/{id}
    @PutMapping("/{id}")
    @PatchMapping("/{id}")
    public User updateUser(@PathVariable Long id, @RequestBody UserDto dto) {
        return userService.updateUser(id, dto);
    }

    // PATCH /api/users/{id}/profile
    @PatchMapping("/{id}/profile")
    public User updateProfile(@PathVariable Long id, @RequestBody UpdateProfileDto dto) {
        return userService.updateProfile(id, dto.getName());
    }

    // DELETE /api/users/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
}