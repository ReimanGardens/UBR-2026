package com.butterfly.controller;

import com.butterfly.model.Butterfly;
import com.butterfly.model.FavoriteButterfly;
import com.butterfly.service.ButterflyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/butterflies")
@CrossOrigin(origins = "*")
public class ButterflyController {

    @Autowired
    private ButterflyService butterflyService;

    // --- Public read endpoints ---

    @GetMapping
    public ResponseEntity<List<Butterfly>> getAllButterflies() {
        return ResponseEntity.ok(butterflyService.getAllButterflies());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getButterflyById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(butterflyService.getButterflyById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @GetMapping("/search")
    public ResponseEntity<List<Butterfly>> searchByName(@RequestParam String name) {
        return ResponseEntity.ok(butterflyService.searchByName(name));
    }

    @GetMapping("/family/{family}")
    public ResponseEntity<List<Butterfly>> getByFamily(@PathVariable String family) {
        return ResponseEntity.ok(butterflyService.getByCommonFamilyName(family));
    }

    // --- Admin-only write endpoints (pass adminUserId as request param) ---

    @PostMapping
    public ResponseEntity<?> createButterfly(
            @RequestParam Long adminUserId,
            @RequestBody Butterfly butterfly) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(
                    butterflyService.createButterfly(adminUserId, butterfly));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateButterfly(
            @RequestParam Long adminUserId,
            @PathVariable Long id,
            @RequestBody Butterfly butterfly) {
        try {
            return ResponseEntity.ok(butterflyService.updateButterfly(adminUserId, id, butterfly));
        } catch (RuntimeException e) {
            String msg = e.getMessage();
            if (msg.contains("not found")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(msg);
            }
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(msg);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteButterfly(
            @RequestParam Long adminUserId,
            @PathVariable Long id) {
        try {
            butterflyService.deleteButterfly(adminUserId, id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(e.getMessage());
        }
    }

    // --- Favorites endpoints ---

    @GetMapping("/favorites/{userId}")
    public ResponseEntity<List<FavoriteButterfly>> getFavorites(@PathVariable Long userId) {
        return ResponseEntity.ok(butterflyService.getFavorites(userId));
    }

    @PostMapping("/favorites")
    public ResponseEntity<?> addFavorite(
            @RequestParam Long userId,
            @RequestParam Long butterflyId) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(
                    butterflyService.addFavorite(userId, butterflyId));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @DeleteMapping("/favorites")
    public ResponseEntity<?> removeFavorite(
            @RequestParam Long userId,
            @RequestParam Long butterflyId) {
        try {
            butterflyService.removeFavorite(userId, butterflyId);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }
}