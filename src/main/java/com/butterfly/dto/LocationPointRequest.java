package com.butterfly.dto;

import lombok.Data;

@Data
public class LocationPointRequest {

    /* seconds offset from survey start */
    private Integer time;

    private LocationDataRequest location;

    @Data
    public static class LocationDataRequest {
        private LocationCoordsRequest coords;
        private Long timestamp;
    }
}