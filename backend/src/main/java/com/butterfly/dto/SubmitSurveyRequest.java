package com.butterfly.dto;

import lombok.Data;
import java.util.List;

@Data
public class SubmitSurveyRequest {
    private Long startTime;
    private Long endTime;
    private Integer secondsElapsed;
    private List<ButterflySighting> butterflySightings;
    private Object weatherEnd;
    private List<SurveyLocationRequest> locations;
}
