package com.butterfly.repository;

import com.butterfly.model.FavoriteButterfly;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface FavoriteButterflyRepository extends JpaRepository<FavoriteButterfly, Long> {
    List<FavoriteButterfly> findByUserId(Long userId);
    Optional<FavoriteButterfly> findByUserIdAndButterflyId(Long userId, Long butterflyId);
    void deleteByUserIdAndButterflyId(Long userId, Long butterflyId);
    boolean existsByUserIdAndButterflyId(Long userId, Long butterflyId);
}
