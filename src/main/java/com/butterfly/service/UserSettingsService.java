package com.butterfly.service;

import com.butterfly.model.User;
import com.butterfly.model.UserSettings;
import com.butterfly.repository.UserRepository;
import com.butterfly.repository.UserSettingsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UserSettingsService {

    @Autowired
    private UserSettingsRepository userSettingsRepository;

    @Autowired
    private UserRepository userRepository;

    public UserSettings getSettings(Long userId) {
        return userSettingsRepository.findByUserId(userId)
                .orElseGet(() -> createDefaultSettings(userId));
    }

    public UserSettings updateSettings(Long userId, UserSettings updated) {
        UserSettings settings = getSettings(userId);
        settings.setUnits(updated.getUnits());
        settings.setState(updated.getState());
        return userSettingsRepository.save(settings);
    }

    private UserSettings createDefaultSettings(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        UserSettings settings = new UserSettings();
        settings.setUser(user);
        return userSettingsRepository.save(settings);
    }
}
