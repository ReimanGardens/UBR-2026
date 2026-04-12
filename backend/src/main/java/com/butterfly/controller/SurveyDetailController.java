package com.butterfly.controller;

import com.butterfly.model.SurveyDetail;
import com.butterfly.service.SurveyDetailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/surveys/{surveyId}/details")
@CrossOrigin(origins = "*")
public class SurveyDetailController {

    @Autowired
    private SurveyDetailService surveyDetailService;

    @GetMapping
    public ResponseEntity<List<SurveyDetail>> getDetails(@PathVariable Integer surveyId) {
        return ResponseEntity.ok(surveyDetailService.getDetailsBySurvey(surveyId));
    }

    @PostMapping
    public ResponseEntity<SurveyDetail> addDetail(
            @PathVariable Integer surveyId,
            @RequestParam Long speciesId,
            @RequestParam(defaultValue = "1") Integer count,
            @RequestParam(required = false) String notes) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(surveyDetailService.addDetail(surveyId, speciesId, count, notes));
    }

    @PutMapping("/{speciesId}")
    public ResponseEntity<SurveyDetail> updateDetail(
            @PathVariable Integer surveyId,
            @PathVariable Long speciesId,
            @RequestParam Integer count,
            @RequestParam(required = false) String notes) {
        return ResponseEntity.ok(surveyDetailService.updateDetail(surveyId, speciesId, count, notes));
    }

    @DeleteMapping("/{speciesId}")
    public ResponseEntity<Void> deleteDetail(
            @PathVariable Integer surveyId,
            @PathVariable Long speciesId) {
        surveyDetailService.deleteDetail(surveyId, speciesId);
        return ResponseEntity.noContent().build();
    }
}
