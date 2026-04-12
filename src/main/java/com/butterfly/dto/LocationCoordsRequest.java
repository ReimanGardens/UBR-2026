package com.butterfly.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class LocationCoordsRequest {

    private BigDecimal latitude;
    private BigDecimal longitude;
    private BigDecimal altitude;
    private BigDecimal accuracy;
}