package com.butterfly.dto;
import java.util.ArrayList;
import com.butterfly.model.State;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateSurveyRequest {
    
    private String name;
    private String type;
    private String description;
    private Integer numRecorders;
    private ArrayList<String> recorderNames;
    private String location;
    private Double windSpeed;
    private Integer cloudCoverage;
    private Double temperature;
}
