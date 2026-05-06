package com.butterfly.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SurveyLocationResponse {
    private Long id;
    private Integer timeOffset;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private Long time;
}
