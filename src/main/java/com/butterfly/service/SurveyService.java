package com.butterfly.service;

import com.butterfly.dto.CreateSurveyRequest;
import com.butterfly.model.Survey;
import com.butterfly.model.User;
import com.butterfly.repository.SurveyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SurveyService {

    @Autowired
    private SurveyRepository surveyRepository;

    @Autowired
    private UserService userService;

    public Survey createSurvey(Long userId, CreateSurveyRequest request) {
        User user = userService.getUserById(userId);

        Survey survey = new Survey();
        survey.setUser(user);
        survey.setName(request.getSurveyName());
        survey.setSections(request.getSections());
        survey.setType(request.getType());
        survey.setDescription(request.getDescription());
        survey.setLocation(request.getLocation());
        survey.setNumRecorders(request.getNumRecorders());
        survey.setRecorderNames(request.getRecorderNames());
        survey.setSections(request.getSections());
        survey.setWindSpeed(request.getWindSpeed());
        survey.setCloudCoverage(request.getCloudCoverage());
        survey.setTemperature(request.getTemperature());
        survey.setLatitude(request.getLatitude());
        survey.setLongitude(request.getLongitude());

        return surveyRepository.save(survey);
    }

    public Survey getSurveyById(Long id) {
        return surveyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Survey not found with id: " + id));
    }

    public List<Survey> getUserSurveys(Long userId) {
        return surveyRepository.findByUserIdOrderBySubmittedAtDesc(userId);
    }

    public List<Survey> getAllSurveys() {
        return surveyRepository.findAll();
    }

    public void deleteSurvey(Long id) {
        Survey survey = getSurveyById(id);
        surveyRepository.delete(survey);
    }
}