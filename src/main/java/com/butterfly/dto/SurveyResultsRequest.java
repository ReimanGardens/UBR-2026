package com.butterfly.dto;

import lombok.Data;
import java.util.ArrayList;

@Data
public class SurveyResultsRequest {

    private Long startTime;
    private Long endTime;
    private Integer secondsElapsed;
    private ArrayList<ButterflySightingRequest> butterflySightings;
    private ArrayList<LocationPointRequest> locations;
}