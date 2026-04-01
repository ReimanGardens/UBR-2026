package com.butterfly.model;

import com.butterfly.converter.StringListConverter;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;

@Entity
@Table(name = "surveys")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Survey {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "survey_id")
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "survey_date", nullable = false)
    private LocalDate surveyDate;

    @Column(name = "name", length = 100)
    private String name;

    @Convert(converter = StringListConverter.class)
    @Column(name = "sections", columnDefinition = "text")
    private ArrayList<String> sections;

    @Column(name = "type", length = 100)
    private String type;

    @Column(name = "description", columnDefinition = "text")
    private String description;

    @Column(name = "location_name", length = 100)
    private String location;

    @Column(name = "num_recorders")
    private Integer numRecorders;

    @Convert(converter = StringListConverter.class)
    @Column(name = "recorder_names", columnDefinition = "text")
    private ArrayList<String> recorderNames;

    @Column(name = "wind_speed")
    private Integer windSpeed;

    @Column(name = "cloud_coverage")
    private Integer cloudCoverage;

    @Column(name = "temperature")
    private Integer temperature;

    @Column(precision = 9, scale = 6)
    private BigDecimal latitude;

    @Column(precision = 9, scale = 6)
    private BigDecimal longitude;

    @Column(name = "comments", columnDefinition = "text")
    private String comments;

    @Column(name = "submitted_at", updatable = false,
            insertable = false, columnDefinition = "timestamp DEFAULT current_timestamp()")
    private LocalDateTime submittedAt;

    @PrePersist
    protected void onCreate() {
        surveyDate = LocalDate.now();
    }
}