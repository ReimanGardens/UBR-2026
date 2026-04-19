package com.butterfly.service;

import com.butterfly.model.Butterfly;
import com.butterfly.model.Survey;
import com.butterfly.model.SurveyDetail;
import com.butterfly.model.SurveyDetailId;
import com.butterfly.repository.ButterflyRepository;
import com.butterfly.repository.SurveyDetailRepository;
import com.butterfly.repository.SurveyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SurveyDetailService {

    @Autowired
    private SurveyDetailRepository surveyDetailRepository;

    @Autowired
    private SurveyRepository surveyRepository;

    @Autowired
    private ButterflyRepository butterflyRepository;

    public List<SurveyDetail> getDetailsBySurvey(Integer surveyId) {
        return surveyDetailRepository.findBySurveyId(surveyId);
    }

    public SurveyDetail addDetail(Integer surveyId, Long speciesId, Integer count, String notes) {
        Survey survey = surveyRepository.findById((long) surveyId)
                .orElseThrow(() -> new RuntimeException("Survey not found with id: " + surveyId));
        Butterfly butterfly = butterflyRepository.findById(speciesId)
                .orElseThrow(() -> new RuntimeException("Butterfly not found with id: " + speciesId));

        SurveyDetail detail = new SurveyDetail();
        detail.setId(new SurveyDetailId(surveyId, speciesId));
        detail.setSurvey(survey);
        detail.setButterfly(butterfly);
        detail.setCount(count);
        detail.setNotes(notes);
        return surveyDetailRepository.save(detail);
    }

    public SurveyDetail updateDetail(Integer surveyId, Long speciesId, Integer count, String notes) {
        SurveyDetail detail = surveyDetailRepository.findById(new SurveyDetailId(surveyId, speciesId))
                .orElseThrow(() -> new RuntimeException("Survey detail not found"));
        detail.setCount(count);
        detail.setNotes(notes);
        return surveyDetailRepository.save(detail);
    }

    public void deleteDetail(Integer surveyId, Long speciesId) {
        SurveyDetailId id = new SurveyDetailId(surveyId, speciesId);
        if (!surveyDetailRepository.existsById(id)) {
            throw new RuntimeException("Survey detail not found");
        }
        surveyDetailRepository.deleteById(id);
    }
}
