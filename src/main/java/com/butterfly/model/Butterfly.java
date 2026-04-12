package com.butterfly.model;

import com.butterfly.converter.StringListConverter;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.ArrayList;

@Entity
@Table(name = "butterflies")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Butterfly {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "species_id")
    private Long id;

    @Column(name = "common_name", nullable = false, length = 100)
    private String commonName;

    @Column(name = "scientific_name", nullable = false, unique = true, length = 100)
    private String scientificName;

    @Column(name = "common_family_name")
    private String commonFamilyName;

    @Column(name = "scientific_family_name")
    private String scientificFamilyName;

    @Column(name = "common_subfamily_name")
    private String commonSubfamilyName;

    @Column(name = "scientific_subfamily_name")
    private String scientificSubfamilyName;

    @Convert(converter = StringListConverter.class)
    @Column(name = "states", columnDefinition = "TEXT")
    private ArrayList<String> states;
}
