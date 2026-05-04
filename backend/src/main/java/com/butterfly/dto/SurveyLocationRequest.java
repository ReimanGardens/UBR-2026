package com.butterfly.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class SurveyLocationRequest {
    private Integer timeOffset;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private Long time;
}
