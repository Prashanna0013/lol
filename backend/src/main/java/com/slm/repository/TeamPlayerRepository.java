package com.slm.repository;

import com.slm.model.TeamPlayer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TeamPlayerRepository extends JpaRepository<TeamPlayer, Long> {
    List<TeamPlayer> findByTeamId(Long teamId);
    List<TeamPlayer> findByPlayerId(Long playerId);
    Optional<TeamPlayer> findByTeamIdAndPlayerId(Long teamId, Long playerId);
    boolean existsByTeamIdAndPlayerId(Long teamId, Long playerId);
    long countByTeamId(Long teamId);
    long countByPlayerId(Long playerId);
    void deleteByTeamIdAndPlayerId(Long teamId, Long playerId);
}
