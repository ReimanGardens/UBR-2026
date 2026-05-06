package com.butterfly.repository;

import com.butterfly.model.SurveyLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SurveyLocationRepository extends JpaRepository<SurveyLocation, Long> {
    List<SurveyLocation> findBySurveyIdOrderByTimeAsc(Long surveyId);
}