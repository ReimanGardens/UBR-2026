package com.butterfly.repository;

import com.butterfly.model.SurveyDetail;
import com.butterfly.model.SurveyDetailId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SurveyDetailRepository extends JpaRepository<SurveyDetail, SurveyDetailId> {
    List<SurveyDetail> findBySurveyId(Integer surveyId);
}
