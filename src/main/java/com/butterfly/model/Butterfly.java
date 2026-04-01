package com.butterfly.model;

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
    private Long id;

    @Column(nullable = false)
    private String commonName;

    @Column(nullable = false, unique = true)
    private String scientificName;

    private String commonFamilyName;
    private String scientificFamilyName;
    private String commonSubfamilyName;
    private String scientificSubfamilyName;
    private ArrayList<String> states;
}
