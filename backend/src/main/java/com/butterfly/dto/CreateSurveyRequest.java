package com.butterfly.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class CreateSurveyRequest {

    @Size(max = 100, message = "Survey name must be 100 characters or less")
    private String name;

    @Size(max = 100, message = "Type must be 100 characters or less")
    private String type;

    @Size(max = 5000, message = "Description must be 5000 characters or less")
    private String description;

    @Min(value = 0, message = "Number of recorders cannot be negative")
    @Max(value = 100, message = "Number of recorders cannot exceed 100")
    private Integer numRecorders;

    private ArrayList<String> recorderNames;

    /* sections for Pollard walk surveys */
    private Integer numSections;

    private ArrayList<String> sections;

    @Size(max = 100, message = "Location must be 100 characters or less")
    private String location;

    private Integer windSpeed;

    @Min(value = 0, message = "Cloud coverage cannot be negative")
    @Max(value = 100, message = "Cloud coverage cannot exceed 100")
    private Integer cloudCoverage;

    private Integer temperature;

    private BigDecimal latitude;

    private BigDecimal longitude;

    private Long startTime;

    private Long endTime;

    private Integer secondsElapsed;

    private List<ButterflySighting> butterflySightings;
    private Object weatherStart;
    private List<SurveyLocationRequest> locations;
}