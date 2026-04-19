package com.butterfly.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "favorite_butterflies",
       uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "butterfly_id"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
public class FavoriteButterfly {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "butterfly_id", nullable = false)
    private Butterfly butterfly;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
