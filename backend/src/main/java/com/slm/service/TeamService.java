package com.slm.service;

import com.slm.model.*;
import com.slm.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TeamService {

    private final TeamRepository teamRepository;
    private final TeamPlayerRepository teamPlayerRepository;
    private final UserRepository userRepository;

    public TeamService(TeamRepository teamRepository, TeamPlayerRepository teamPlayerRepository, UserRepository userRepository) {
        this.teamRepository = teamRepository;
        this.teamPlayerRepository = teamPlayerRepository;
        this.userRepository = userRepository;
    }

    public List<Team> getAllTeams() {
        return teamRepository.findAll();
    }

    public Team getTeamById(Long id) {
        return teamRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Team not found with id: " + id));
    }

    public List<Team> getTeamsByOwnerId(Long ownerId) {
        return teamRepository.findByOwnerId(ownerId);
    }

    public Team createTeam(Team team, Long ownerId) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new RuntimeException("Owner not found"));
        team.setOwnerId(ownerId);
        team.setOwnerName(owner.getName());
        if (team.getRemainingBudget() == null) {
            team.setRemainingBudget(team.getBudget());
        }
        return teamRepository.save(team);
    }

    public Team updateTeam(Long id, Team updatedData) {
        Team team = getTeamById(id);
        if (updatedData.getName() != null) team.setName(updatedData.getName());
        if (updatedData.getSport() != null) team.setSport(updatedData.getSport());
        if (updatedData.getBudget() != null) team.setBudget(updatedData.getBudget());
        if (updatedData.getRemainingBudget() != null) team.setRemainingBudget(updatedData.getRemainingBudget());
        if (updatedData.getDescription() != null) team.setDescription(updatedData.getDescription());
        if (updatedData.getWins() != null) team.setWins(updatedData.getWins());
        if (updatedData.getLosses() != null) team.setLosses(updatedData.getLosses());
        if (updatedData.getDraws() != null) team.setDraws(updatedData.getDraws());
        if (updatedData.getPoints() != null) team.setPoints(updatedData.getPoints());
        return teamRepository.save(team);
    }

    public void deleteTeam(Long id) {
        if (!teamRepository.existsById(id)) {
            throw new RuntimeException("Team not found with id: " + id);
        }
        teamRepository.deleteById(id);
    }

    @Transactional
    public TeamPlayer addPlayerToTeam(Long teamId, Long playerId, Double bidAmount, String role) {
        Team team = getTeamById(teamId);
        User player = userRepository.findById(playerId)
                .orElseThrow(() -> new RuntimeException("Player not found"));

        if (teamPlayerRepository.existsByTeamIdAndPlayerId(teamId, playerId)) {
            throw new RuntimeException("Player is already in this team");
        }

        if (bidAmount != null && team.getRemainingBudget() < bidAmount) {
            throw new RuntimeException("Insufficient budget. Remaining: " + team.getRemainingBudget());
        }

        TeamPlayer tp = new TeamPlayer(teamId, playerId, player.getName(), bidAmount != null ? bidAmount : 0.0, role);
        tp = teamPlayerRepository.save(tp);

        team.setPlayerCount((int) teamPlayerRepository.countByTeamId(teamId));
        if (bidAmount != null) {
            team.setRemainingBudget(team.getRemainingBudget() - bidAmount);
        }
        teamRepository.save(team);

        return tp;
    }

    @Transactional
    public void removePlayerFromTeam(Long teamId, Long playerId) {
        TeamPlayer tp = teamPlayerRepository.findByTeamIdAndPlayerId(teamId, playerId)
                .orElseThrow(() -> new RuntimeException("Player not found in this team"));

        Team team = getTeamById(teamId);
        team.setRemainingBudget(team.getRemainingBudget() + tp.getBidAmount());
        team.setPlayerCount(Math.max(0, team.getPlayerCount() - 1));
        teamRepository.save(team);

        teamPlayerRepository.delete(tp);
    }

    public List<TeamPlayer> getTeamPlayers(Long teamId) {
        return teamPlayerRepository.findByTeamId(teamId);
    }

    public List<TeamPlayer> getPlayerTeams(Long playerId) {
        return teamPlayerRepository.findByPlayerId(playerId);
    }

    public List<Team> getLeaderboard() {
        return teamRepository.findAllByOrderByPointsDesc();
    }
}
