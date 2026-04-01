package com.butterfly.service;

import com.butterfly.model.Butterfly;
import com.butterfly.model.FavoriteButterfly;
import com.butterfly.model.User;
import com.butterfly.repository.ButterflyRepository;
import com.butterfly.repository.FavoriteButterflyRepository;
import com.butterfly.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ButterflyService {

    @Autowired
    private ButterflyRepository butterflyRepository;

    @Autowired
    private FavoriteButterflyRepository favoriteButterflyRepository;

    @Autowired
    private UserRepository userRepository;

    // --- Public read operations ---

    public List<Butterfly> getAllButterflies() {
        return butterflyRepository.findAll();
    }

    public Butterfly getButterflyById(Long id) {
        return butterflyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Butterfly not found with id: " + id));
    }

    public List<Butterfly> searchByName(String name) {
        return butterflyRepository.findByCommonNameContainingIgnoreCase(name);
    }

    public List<Butterfly> getByCommonFamilyName(String commonFamilyName) {
        return butterflyRepository.findByCommonFamilyName(commonFamilyName);
    }

    // --- Admin-only write operations ---

    public Butterfly createButterfly(Long adminUserId, Butterfly butterfly) {
        requireAdmin(adminUserId);
        return butterflyRepository.save(butterfly);
    }

    public Butterfly updateButterfly(Long adminUserId, Long id, Butterfly updated) {
        requireAdmin(adminUserId);
        Butterfly existing = getButterflyById(id);
        existing.setCommonName(updated.getCommonName());
        existing.setScientificName(updated.getScientificName());
        existing.setCommonFamilyName(updated.getCommonFamilyName());
        existing.setScientificFamilyName(updated.getScientificFamilyName());
        existing.setCommonSubfamilyName(updated.getCommonSubfamilyName());
        existing.setScientificSubfamilyName(updated.getScientificSubfamilyName());
        existing.setStates(updated.getStates());
        return butterflyRepository.save(existing);
    }

    public void deleteButterfly(Long adminUserId, Long id) {
        requireAdmin(adminUserId);
        butterflyRepository.deleteById(id);
    }

    // --- Favorites ---

    public List<FavoriteButterfly> getFavorites(Long userId) {
        return favoriteButterflyRepository.findByUserId(userId);
    }

    public FavoriteButterfly addFavorite(Long userId, Long butterflyId) {
        if (favoriteButterflyRepository.existsByUserIdAndButterflyId(userId, butterflyId)) {
            throw new RuntimeException("Butterfly is already in favorites");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        Butterfly butterfly = getButterflyById(butterflyId);
        FavoriteButterfly favorite = new FavoriteButterfly();
        favorite.setUser(user);
        favorite.setButterfly(butterfly);
        return favoriteButterflyRepository.save(favorite);
    }

    @Transactional
    public void removeFavorite(Long userId, Long butterflyId) {
        if (!favoriteButterflyRepository.existsByUserIdAndButterflyId(userId, butterflyId)) {
            throw new RuntimeException("Favorite not found");
        }
        favoriteButterflyRepository.deleteByUserIdAndButterflyId(userId, butterflyId);
    }

    // --- Helper ---

    private void requireAdmin(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        if (!user.isAdmin()) {
            throw new RuntimeException("Access denied: admin privileges required");
        }
    }
}