package com.butterfly.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "user_preferences")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserSettings {

    // user_id is both the PK and FK to users
    @Id
    @Column(name = "user_id")
    private Long id;

    @OneToOne
    @MapsId
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "default_survey_name")
    private String defaultSurveyName;

    @Column(name = "default_surveyor_name")
    private String defaultSurveyorName;

    @Column(name = "default_survey_type")
    private String surveyType;

    @Column(name = "default_transect_division_format")
    private String transectDivision;

    @Column(name = "default_location", columnDefinition = "TEXT")
    private String state;

    @Column(name = "temperature_unit", length = 1)
    private String units = "F";

    @Column(name = "section_type")
    private String sectionType;

    @Column(name = "num_sections")
    private Integer numSections;

    @Column(name = "wind_speed_type")
    private String windType;

    @Column(name = "cloud_cover_type")
    private String cloudType;

    @Column(name = "viewing_radius")
    private Integer viewingRadius;

    @Column(name = "transect_distance_measurement")
    private Integer transectDistanceMeasurement;
}