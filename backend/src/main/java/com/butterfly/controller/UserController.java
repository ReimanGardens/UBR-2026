package com.butterfly.controller;

import com.butterfly.dto.AuthResponse;
import com.butterfly.dto.LoginRequest;
import com.butterfly.dto.SignupRequest;
import com.butterfly.model.User;
import com.butterfly.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserService userService;

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> signup(@Valid @RequestBody SignupRequest request) {
        try {
            User user = userService.signup(request);

            AuthResponse response = new AuthResponse(
                user.getId(),
                user.getUsername(),
                user.getFirstName(),
                user.getLastName(),
                "User registered successfully",
                user.isAdmin()
            );

            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            AuthResponse errorResponse = new AuthResponse();
            errorResponse.setMessage(e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        try {
            User user = userService.login(request);

            AuthResponse response = new AuthResponse(
                user.getId(),
                user.getUsername(),
                user.getFirstName(),
                user.getLastName(),
                "Login successful",
                user.isAdmin()
            );

            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            AuthResponse errorResponse = new AuthResponse();
            errorResponse.setMessage(e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorResponse);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        try {
            User user = userService.getUserById(id);
            return ResponseEntity.ok(user);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }
    // Admin-only endpoint to get all users
    @GetMapping
    public ResponseEntity<?> getAllUsers(@RequestParam Long adminUserId) {
        try {
            List<User> users = userService.getAllUsers(adminUserId);
            return ResponseEntity.ok(users);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(e.getMessage());
        }
    }
    // Admin-only endpoint to set or revoke admin status
    @PutMapping("/{id}/admin")
    public ResponseEntity<?> setAdminStatus(
            @PathVariable Long id,
            @RequestParam Long adminUserId,
            @RequestParam boolean isAdmin) {
        try {
            User updated = userService.setAdminStatus(adminUserId, id, isAdmin);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            String msg = e.getMessage();
            if (msg.contains("Access denied")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(msg);
            }
            if (msg.contains("not found")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(msg);
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(msg);
        }
    }
    // Admin-only endpoint to delete a user
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(
            @PathVariable Long id,
            @RequestParam Long adminUserId) {
        try {
            userService.deleteUser(adminUserId, id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            String msg = e.getMessage();
            if (msg.contains("Access denied")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(msg);
            }
            if (msg.contains("not found")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(msg);
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(msg);
        }
    }
}