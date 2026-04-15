package com.butterfly.dto;

import lombok.Data;
import java.util.List;

@Data
public class ButterflySighting {
    private Long speciesId;
    private List<Integer> sectionSightings;
    private Integer total;
}
