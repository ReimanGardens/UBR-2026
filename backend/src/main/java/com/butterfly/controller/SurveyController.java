package com.butterfly.controller;

import com.butterfly.dto.CreateSurveyRequest;
import com.butterfly.dto.SubmitSurveyRequest;
import com.butterfly.dto.SurveyLocationResponse;
import com.butterfly.model.Survey;
import com.butterfly.service.SurveyService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/surveys")
@CrossOrigin(origins = "*")
public class SurveyController {

    @Autowired
    private SurveyService surveyService;

    @PostMapping
    public ResponseEntity<Long> createSurvey(
            @Valid @RequestBody CreateSurveyRequest request,
            @RequestParam Long userId) {

        Long surveyId = surveyService.createSurvey(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(surveyId);
    }

    @GetMapping("/{id}/locations")
    public ResponseEntity<List<SurveyLocationResponse>> getSurveyLocations(@PathVariable Long id) {
        return ResponseEntity.ok(surveyService.getLocationBreadcrumbs(id));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Survey> getSurveyById(@PathVariable Long id) {
        Survey survey = surveyService.getSurveyById(id);
        return ResponseEntity.ok(survey);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Survey>> getUserSurveys(@PathVariable Long userId) {
        List<Survey> surveys = surveyService.getUserSurveys(userId);
        return ResponseEntity.ok(surveys);
    }

    @GetMapping
    public ResponseEntity<List<Survey>> getAllSurveys() {
        List<Survey> surveys = surveyService.getAllSurveys();
        return ResponseEntity.ok(surveys);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSurvey(@PathVariable Long id) {
        surveyService.deleteSurvey(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/submitAll")
    public ResponseEntity<?> submitFullSurvey(
        @PathVariable Long id,
        @RequestParam Long userId,
        @RequestBody SubmitSurveyRequest request) {
    try {
        Long surveyId = surveyService.submitFullSurvey(userId, id, request);
        return ResponseEntity.ok(surveyId);
    } catch (RuntimeException e) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
    }
}
}
