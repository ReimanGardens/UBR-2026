package com.butterfly.service;

import com.butterfly.dto.UserSettingsRequest;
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

    public UserSettingsRequest getSettingsResponse(Long userId) {
        UserSettings settings = getSettings(userId);
        UserSettingsRequest response = new UserSettingsRequest();
        response.setLocation(settings.getState());
        response.setTemperatureUnit(settings.getUnits());
        response.setDefaultSurveyName(settings.getDefaultSurveyName());
        response.setDefaultSurveyorName(settings.getDefaultSurveyorName());
        response.setSurveyType(settings.getSurveyType());
        response.setTransectDivision(settings.getTransectDivision());
        response.setSectionType(settings.getSectionType());
        response.setNumSections(settings.getNumSections());
        response.setWindType(settings.getWindType());
        response.setCloudType(settings.getCloudType());
        response.setViewingRadius(settings.getViewingRadius());
        response.setTransectDistanceMeasurement(settings.getTransectDistanceMeasurement());
        return response;
    }

    public UserSettings saveSettings(Long userId, UserSettingsRequest request) {
        UserSettings settings = getSettings(userId);
        settings.setState(request.getLocation());
        settings.setUnits(request.getTemperatureUnit());
        settings.setDefaultSurveyName(request.getDefaultSurveyName());
        settings.setDefaultSurveyorName(request.getDefaultSurveyorName());
        settings.setSurveyType(request.getSurveyType());
        settings.setTransectDivision(request.getTransectDivision());
        settings.setSectionType(request.getSectionType());
        settings.setNumSections(request.getNumSections());
        settings.setWindType(request.getWindType());
        settings.setCloudType(request.getCloudType());
        settings.setViewingRadius(request.getViewingRadius());
        settings.setTransectDistanceMeasurement(request.getTransectDistanceMeasurement());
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
