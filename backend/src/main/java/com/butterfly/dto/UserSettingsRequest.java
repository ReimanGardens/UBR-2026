package com.butterfly.dto;

import lombok.Data;

@Data
public class UserSettingsRequest {
    private String defaultSurveyName;
    private String defaultSurveyorName;
    private String surveyType;
    private String transectDivision;
    private String location;
    private String temperatureUnit;
    private String sectionType;
    private Integer numSections;
    private String windType;
    private String cloudType;
    private Integer viewingRadius;
    private Integer transectDistanceMeasurement;
}
