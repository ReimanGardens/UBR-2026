package com.butterfly.service;

import com.butterfly.dto.ButterflySighting;
import com.butterfly.dto.CreateSurveyRequest;
import com.butterfly.dto.SubmitSurveyRequest;
import com.butterfly.dto.SurveyLocationRequest;
import com.butterfly.model.Butterfly;
import com.butterfly.model.Survey;
import com.butterfly.model.SurveyDetail;
import com.butterfly.model.SurveyDetailId;
import com.butterfly.model.SurveyLocation;
import com.butterfly.model.User;
import com.butterfly.repository.ButterflyRepository;
import com.butterfly.repository.SurveyDetailRepository;
import com.butterfly.repository.SurveyLocationRepository;
import com.butterfly.repository.SurveyRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class SurveyService {

    @Autowired
    private SurveyRepository surveyRepository;

    @Autowired
    private SurveyDetailRepository surveyDetailRepository;

    @Autowired
    private ButterflyRepository butterflyRepository;

    @Autowired
    private SurveyLocationRepository surveyLocationRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private ObjectMapper objectMapper;

    @Transactional
    public Survey createSurvey(Long userId, CreateSurveyRequest request) {
        User user = userService.getUserById(userId);

        Survey survey = new Survey();
        survey.setUser(user);
        survey.setName(request.getName());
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
        survey.setStartTime(request.getStartTime());
        survey.setEndTime(request.getEndTime());
        survey.setSecondsElapsed(request.getSecondsElapsed());

        if (request.getWeatherStart() != null) {
            survey.setWeatherStart(serializeWeather(request.getWeatherStart()));
        }

        Survey saved = surveyRepository.save(survey);

        if (request.getButterflySightings() != null) {
            for (ButterflySighting sighting : request.getButterflySightings()) {
                Butterfly butterfly = butterflyRepository.findById(sighting.getSpeciesId())
                        .orElseThrow(() -> new RuntimeException("Butterfly not found with id: " + sighting.getSpeciesId()));

                SurveyDetailId detailId = new SurveyDetailId(saved.getId(), sighting.getSpeciesId());
                SurveyDetail detail = new SurveyDetail();
                detail.setId(detailId);
                detail.setSurvey(saved);
                detail.setButterfly(butterfly);
                detail.setTotal(sighting.getTotal().intValue());

                if (sighting.getSectionSightings() != null) {
                    ArrayList<String> sectionSightings = sighting.getSectionSightings().stream()
                            .map(String::valueOf)
                            .collect(Collectors.toCollection(ArrayList::new));
                    detail.setSectionSightings(sectionSightings);
                }

                surveyDetailRepository.save(detail);
            }
        }

        return saved;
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

    @Transactional
    public Long submitFullSurvey(Long userId, Long surveyId, SubmitSurveyRequest request) {
        Survey survey = getSurveyById(surveyId);
        User user = userService.getUserById(userId);

        if (!survey.getUser().getId().equals(userId)) {
            throw new RuntimeException("Survey does not belong to user: " + userId);
        }

        survey.setStartTime(request.getStartTime());
        survey.setEndTime(request.getEndTime());
        survey.setSecondsElapsed(request.getSecondsElapsed());

        if (request.getWeatherEnd() != null) {
            survey.setWeatherEnd(serializeWeather(request.getWeatherEnd()));
        }

        surveyRepository.save(survey);

        if (request.getButterflySightings() != null) {
            for (ButterflySighting sighting : request.getButterflySightings()) {
                Butterfly butterfly = butterflyRepository.findById(sighting.getSpeciesId())
                        .orElseThrow(() -> new RuntimeException("Butterfly not found with id: " + sighting.getSpeciesId()));

                SurveyDetailId detailId = new SurveyDetailId(surveyId, sighting.getSpeciesId());
                SurveyDetail detail = new SurveyDetail();
                detail.setId(detailId);
                detail.setSurvey(survey);
                detail.setButterfly(butterfly);
                detail.setTotal(sighting.getTotal().intValue());

                if (sighting.getSectionSightings() != null) {
                    ArrayList<String> sectionSightings = sighting.getSectionSightings().stream()
                            .map(String::valueOf)
                            .collect(Collectors.toCollection(ArrayList::new));
                    detail.setSectionSightings(sectionSightings);
                }

                surveyDetailRepository.save(detail);
            }
        }

        if (request.getLocations() != null) {
            for (SurveyLocationRequest loc : request.getLocations()) {
                SurveyLocation location = new SurveyLocation();
                location.setSurvey(survey);
                location.setTimeOffset(loc.getTimeOffset());
                location.setLatitude(loc.getLatitude());
                location.setLongitude(loc.getLongitude());
                location.setTime(loc.getTime() != null ? loc.getTime() : 0L);
                surveyLocationRepository.save(location);
            }
        }

        return surveyId;
    }

    private String serializeWeather(Object weather) {
        try {
            return objectMapper.writeValueAsString(weather);
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize weather data: " + e.getMessage());
        }
    }
}