package com.slm.repository;

import com.slm.model.Match;
import com.slm.model.enums.MatchStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface MatchRepository extends JpaRepository<Match, Long> {
    List<Match> findByStatus(MatchStatus status);
    List<Match> findBySport(String sport);
    
    @Query("SELECT m FROM Match m WHERE m.team1Id = :teamId OR m.team2Id = :teamId")
    List<Match> findByTeamId(@Param("teamId") Long teamId);
    
    List<Match> findByCreatedBy(Long createdBy);
    List<Match> findAllByOrderByMatchDateDesc();
    long countByStatus(MatchStatus status);
}
