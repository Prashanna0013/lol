package com.slm.controller;

import com.slm.service.TeamService;
import com.slm.model.Team;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leaderboard")
public class LeaderboardController {

    private final TeamService teamService;

    public LeaderboardController(TeamService teamService) {
        this.teamService = teamService;
    }

    @GetMapping
    public ResponseEntity<List<Team>> getLeaderboard() {
        return ResponseEntity.ok(teamService.getLeaderboard());
    }
}
