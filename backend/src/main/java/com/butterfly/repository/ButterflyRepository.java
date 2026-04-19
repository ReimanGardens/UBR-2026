package com.butterfly.repository;

import com.butterfly.model.Butterfly;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ButterflyRepository extends JpaRepository<Butterfly, Long> {
    Optional<Butterfly> findByScientificName(String scientificName);
    List<Butterfly> findByCommonNameContainingIgnoreCase(String name);
    List<Butterfly> findByCommonFamilyName(String commonFamilyName);
}
