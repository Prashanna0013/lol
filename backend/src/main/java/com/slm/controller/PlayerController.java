package com.slm.controller;

import com.slm.dto.ApiResponse;
import com.slm.model.Team;
import com.slm.model.TeamPlayer;
import com.slm.model.User;
import com.slm.repository.TeamPlayerRepository;
import com.slm.repository.TeamRepository;
import com.slm.service.PlayerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/players")
public class PlayerController {

    private final PlayerService playerService;
    private final TeamPlayerRepository teamPlayerRepository;
    private final TeamRepository teamRepository;

    public PlayerController(PlayerService playerService, TeamPlayerRepository teamPlayerRepository, TeamRepository teamRepository) {
        this.playerService = playerService;
        this.teamPlayerRepository = teamPlayerRepository;
        this.teamRepository = teamRepository;
    }

    @GetMapping
    public ResponseEntity<List<User>> getAllPlayers() {
        List<User> players = playerService.getAllPlayers();
        players.forEach(p -> p.setPassword(null));
        return ResponseEntity.ok(players);
    }

    @GetMapping("/search")
    public ResponseEntity<List<User>> searchPlayers(@RequestParam String q) {
        List<User> players = playerService.searchPlayers(q);
        players.forEach(p -> p.setPassword(null));
        return ResponseEntity.ok(players);
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getPlayerById(@PathVariable Long id) {
        User player = playerService.getPlayerById(id);
        player.setPassword(null);
        return ResponseEntity.ok(player);
    }

    @PutMapping("/{id}")
    public ResponseEntity<User> updatePlayer(@PathVariable Long id, @RequestBody User updatedData) {
        User player = playerService.updatePlayer(id, updatedData);
        player.setPassword(null);
        return ResponseEntity.ok(player);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deletePlayer(@PathVariable Long id) {
        playerService.deletePlayer(id);
        return ResponseEntity.ok(ApiResponse.ok("Player deleted successfully"));
    }

    @GetMapping("/all")
    public ResponseEntity<List<User>> getAllUsers() {
        List<User> users = playerService.getAllUsers();
        users.forEach(u -> u.setPassword(null));
        return ResponseEntity.ok(users);
    }

    @GetMapping("/all-with-teams")
    public ResponseEntity<List<Map<String, Object>>> getAllUsersWithTeams() {
        List<User> users = playerService.getAllUsers();
        List<Map<String, Object>> result = new ArrayList<>();
        for (User u : users) {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", u.getId());
            map.put("name", u.getName());
            map.put("email", u.getEmail());
            map.put("role", u.getRole());
            map.put("sport", u.getSport());
            map.put("skillLevel", u.getSkillLevel());
            map.put("basePrice", u.getBasePrice());
            map.put("verified", u.getVerified());
            map.put("createdAt", u.getCreatedAt());
            // Look up team assignment for PLAYER role users
            String teamName = "—";
            if (u.getRole().name().equals("PLAYER")) {
                List<TeamPlayer> tps = teamPlayerRepository.findByPlayerId(u.getId());
                if (!tps.isEmpty()) {
                    try {
                        Team team = teamRepository.findById(tps.get(0).getTeamId()).orElse(null);
                        teamName = team != null ? team.getName() : "Unknown";
                    } catch (Exception e) {
                        teamName = "Unknown";
                    }
                } else {
                    teamName = "Unassigned";
                }
            }
            map.put("teamName", teamName);
            result.add(map);
        }
        return ResponseEntity.ok(result);
    }
}
