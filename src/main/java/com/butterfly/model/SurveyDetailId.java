package com.butterfly.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.io.Serializable;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SurveyDetailId implements Serializable {

    @Column(name = "survey_id")
    private Long surveyId;

    @Column(name = "species_id")
    private Long speciesId;
}