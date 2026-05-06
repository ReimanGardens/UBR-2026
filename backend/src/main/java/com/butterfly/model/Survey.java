package com.butterfly.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;

import com.butterfly.converter.StringListConverter;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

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

    @Column(name = "name", length = 100)
    private String name;
    @Column(name = "type", length = 100)
    private String type;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "location_name", length = 100)
    private String location;

    @Column(name = "num_sections")
    private Integer numSections;

    @Column(name = "num_recorders")
    private Integer numRecorders;

    @Convert(converter = StringListConverter.class)
    @Column(name = "recorder_names", columnDefinition = "TEXT")
    private ArrayList<String> recorderNames;

    /* sections for Pollard surveys */
    @Convert(converter = StringListConverter.class)
    @Column(name = "sections", columnDefinition = "TEXT")
    private ArrayList<String> sections;

    @Column(name = "wind_speed")
    private Integer windSpeed;

    @Column(name = "cloud_coverage")
    private Integer cloudCoverage;

    @Column(name = "temperature")
    private Integer temperature;

    @Column(name = "latitude", precision = 9, scale = 6)
    private BigDecimal latitude;

    @Column(name = "longitude", precision = 9, scale = 6)
    private BigDecimal longitude;

    @Column(name = "start_time")
    private Long startTime;

    @Column(name = "end_time")
    private Long endTime;

    @Column(name = "seconds_elapsed")
    private Integer secondsElapsed;

    @Column(name = "comments", columnDefinition = "TEXT")
    private String comments;

    @Column(name = "survey_date")
    private LocalDate surveyDate;

    @Column(name = "submitted_at")
    private java.time.LocalDateTime submittedAt;

    @Column(name = "weather_start", columnDefinition = "TEXT")
    private String weatherStart;

    @Column(name = "weather_end", columnDefinition = "TEXT")
    private String weatherEnd;

    @PrePersist
    protected void onCreate() {
        surveyDate = LocalDate.now();
        submittedAt = java.time.LocalDateTime.now();
    }
}