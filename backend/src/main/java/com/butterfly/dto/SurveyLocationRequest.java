package com.butterfly.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import java.math.BigDecimal;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SurveyLocationRequest {
    private Integer timeOffset;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private Long time;
    private Geolocation location;

    public Integer getTimeOffset() {
        if (timeOffset != null) {
            return timeOffset;
        }
        if (time != null) {
            return time.intValue();
        }
        return null;
    }

    public BigDecimal getLatitude() {
        if (latitude != null) {
            return latitude;
        }
        if (location != null && location.getCoords() != null) {
            return location.getCoords().getLatitude();
        }
        return null;
    }

    public BigDecimal getLongitude() {
        if (longitude != null) {
            return longitude;
        }
        if (location != null && location.getCoords() != null) {
            return location.getCoords().getLongitude();
        }
        return null;
    }

    public Long getTime() {
        if (location != null && location.getTimestamp() != null) {
            return location.getTimestamp();
        }
        return time;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Geolocation {
        private Coords coords;
        private Long timestamp;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Coords {
        private BigDecimal latitude;
        private BigDecimal longitude;
    }
}
