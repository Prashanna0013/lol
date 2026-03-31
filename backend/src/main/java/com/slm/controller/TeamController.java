package com.slm.controller;

import com.slm.config.JwtUtil;
import com.slm.dto.ApiResponse;
import com.slm.model.Team;
import com.slm.model.TeamPlayer;
import com.slm.service.TeamService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/teams")
public class TeamController {

    private final TeamService teamService;
    private final JwtUtil jwtUtil;

    public TeamController(TeamService teamService, JwtUtil jwtUtil) {
        this.teamService = teamService;
        this.jwtUtil = jwtUtil;
    }

    @GetMapping
    public ResponseEntity<List<Team>> getAllTeams() {
        return ResponseEntity.ok(teamService.getAllTeams());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Team> getTeamById(@PathVariable Long id) {
        return ResponseEntity.ok(teamService.getTeamById(id));
    }

    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<List<Team>> getTeamsByOwner(@PathVariable Long ownerId) {
        return ResponseEntity.ok(teamService.getTeamsByOwnerId(ownerId));
    }

    @PostMapping
    public ResponseEntity<Team> createTeam(@RequestBody Team team, @RequestHeader("Authorization") String authHeader) {
        String token = authHeader.substring(7);
        Long ownerId = jwtUtil.getUserIdFromToken(token);
        return ResponseEntity.ok(teamService.createTeam(team, ownerId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Team> updateTeam(@PathVariable Long id, @RequestBody Team team) {
        return ResponseEntity.ok(teamService.updateTeam(id, team));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deleteTeam(@PathVariable Long id) {
        teamService.deleteTeam(id);
        return ResponseEntity.ok(ApiResponse.ok("Team deleted successfully"));
    }

    // Team Players
    @GetMapping("/{id}/players")
    public ResponseEntity<List<TeamPlayer>> getTeamPlayers(@PathVariable Long id) {
        return ResponseEntity.ok(teamService.getTeamPlayers(id));
    }

    @PostMapping("/{id}/players")
    public ResponseEntity<TeamPlayer> addPlayerToTeam(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Long playerId = Long.valueOf(body.get("playerId").toString());
        Double bidAmount = body.containsKey("bidAmount") ? Double.valueOf(body.get("bidAmount").toString()) : 0.0;
        String role = body.containsKey("role") ? body.get("role").toString() : null;
        return ResponseEntity.ok(teamService.addPlayerToTeam(id, playerId, bidAmount, role));
    }

    @DeleteMapping("/{id}/players/{playerId}")
    public ResponseEntity<ApiResponse> removePlayerFromTeam(@PathVariable Long id, @PathVariable Long playerId) {
        teamService.removePlayerFromTeam(id, playerId);
        return ResponseEntity.ok(ApiResponse.ok("Player removed from team"));
    }

    @GetMapping("/player/{playerId}")
    public ResponseEntity<List<TeamPlayer>> getPlayerTeams(@PathVariable Long playerId) {
        return ResponseEntity.ok(teamService.getPlayerTeams(playerId));
    }
}
