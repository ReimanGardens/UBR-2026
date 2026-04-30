package com.butterfly.model;

import com.butterfly.converter.StringListConverter;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.ArrayList;

@Entity
@Table(name = "survey_details")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SurveyDetail {

    @EmbeddedId
    private SurveyDetailId id;

    @ManyToOne
    @MapsId("surveyId")
    @JoinColumn(name = "survey_id", nullable = false)
    private Survey survey;

    @ManyToOne
    @MapsId("speciesId")
    @JoinColumn(name = "species_id", nullable = false)
    private Butterfly butterfly;

    @Convert(converter = StringListConverter.class)
    @Column(name = "section_sightings", columnDefinition = "TEXT")
    private ArrayList<String> sectionSightings;

    @Column(name = "total")
    private Integer total;

    @Column(name = "count", columnDefinition = "int default 1")
    private Integer count;

    @Convert(converter = StringListConverter.class)
    @Column(name = "section_counts", columnDefinition = "TEXT")
    private ArrayList<String> sectionCounts;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;
}
