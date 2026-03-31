package com.slm.repository;

import com.slm.model.MatchTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MatchTemplateRepository extends JpaRepository<MatchTemplate, Long> {
    List<MatchTemplate> findBySport(String sport);
}
