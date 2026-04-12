package com.butterfly.controller;

import com.butterfly.dto.UserSettingsRequest;
import com.butterfly.model.UserSettings;
import com.butterfly.service.UserSettingsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users/{userId}/settings")
@CrossOrigin(origins = "*")
public class UserSettingsController {

    @Autowired
    private UserSettingsService userSettingsService;

    @GetMapping
    public ResponseEntity<?> getSettings(@PathVariable Long userId) {
        try {
            return ResponseEntity.ok(userSettingsService.getSettingsResponse(userId));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @PostMapping
    public ResponseEntity<?> saveSettings(
            @PathVariable Long userId,
            @RequestBody UserSettingsRequest request) {
        try {
            return ResponseEntity.ok(userSettingsService.saveSettings(userId, request));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PutMapping
    public ResponseEntity<?> updateSettings(
            @PathVariable Long userId,
            @RequestBody UserSettings settings) {
        try {
            return ResponseEntity.ok(userSettingsService.updateSettings(userId, settings));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
}
