package com.butterfly.dto;

import lombok.Data;
import java.util.ArrayList;

@Data
public class ButterflySightingRequest {

    private Long speciesId;

    /* count per section */
    private ArrayList<Integer> sectionSightings;

    private Integer total;
}