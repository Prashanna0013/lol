package com.slm.controller;

import com.slm.dto.ApiResponse;
import com.slm.model.User;
import com.slm.service.PlayerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/players")
public class PlayerController {

    private final PlayerService playerService;

    public PlayerController(PlayerService playerService) {
        this.playerService = playerService;
    }

    @GetMapping
    public ResponseEntity<List<User>> getAllPlayers() {
        List<User> players = playerService.getAllPlayers();
        // Remove passwords from response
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
}
