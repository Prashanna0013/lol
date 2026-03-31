package com.slm.repository;

import com.slm.model.Team;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TeamRepository extends JpaRepository<Team, Long> {
    List<Team> findByOwnerId(Long ownerId);
    List<Team> findBySport(String sport);
    List<Team> findAllByOrderByPointsDesc();
    boolean existsByNameIgnoreCase(String name);
}
