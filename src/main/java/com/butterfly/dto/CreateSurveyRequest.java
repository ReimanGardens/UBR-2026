package com.butterfly.dto;

import com.butterfly.model.State;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateSurveyRequest {
    
    private String surveyName;

    private String description;
    private State state;
    private String location;
}
