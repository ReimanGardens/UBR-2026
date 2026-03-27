package com.butterfly.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "user_settings")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false)
    private String units = "metric";

    private String state;
    private String defaultSurveyName;
    private String defaultSurveyorName;
    private String surveyType;
    private String transectDivision;
    private String sectionType;
    private Integer numSections;
    private String windType;
    private String cloudType;
    private Integer viewingRadius;
    private String transectDistanceMeasurement;
}
