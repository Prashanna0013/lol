package com.slm.controller;

import com.slm.config.JwtUtil;
import com.slm.dto.ApiResponse;
import com.slm.model.Match;
import com.slm.model.MatchTemplate;
import com.slm.service.MatchService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class MatchController {

    private final MatchService matchService;
    private final JwtUtil jwtUtil;

    public MatchController(MatchService matchService, JwtUtil jwtUtil) {
        this.matchService = matchService;
        this.jwtUtil = jwtUtil;
    }

    @GetMapping("/matches")
    public ResponseEntity<List<Match>> getAllMatches() {
        return ResponseEntity.ok(matchService.getAllMatches());
    }

    @GetMapping("/matches/{id}")
    public ResponseEntity<Match> getMatchById(@PathVariable Long id) {
        return ResponseEntity.ok(matchService.getMatchById(id));
    }

    @GetMapping("/matches/team/{teamId}")
    public ResponseEntity<List<Match>> getMatchesByTeam(@PathVariable Long teamId) {
        return ResponseEntity.ok(matchService.getMatchesByTeamId(teamId));
    }

    @PostMapping("/matches")
    public ResponseEntity<Match> createMatch(@RequestBody Match match, @RequestHeader("Authorization") String authHeader) {
        String token = authHeader.substring(7);
        Long userId = jwtUtil.getUserIdFromToken(token);
        match.setCreatedBy(userId);
        return ResponseEntity.ok(matchService.createMatch(match));
    }

    @PutMapping("/matches/{id}")
    public ResponseEntity<Match> updateMatch(@PathVariable Long id, @RequestBody Match match) {
        return ResponseEntity.ok(matchService.updateMatch(id, match));
    }

    @DeleteMapping("/matches/{id}")
    public ResponseEntity<ApiResponse> deleteMatch(@PathVariable Long id) {
        matchService.deleteMatch(id);
        return ResponseEntity.ok(ApiResponse.ok("Match deleted successfully"));
    }

    // Match Templates
    @GetMapping("/match-templates")
    public ResponseEntity<List<MatchTemplate>> getAllTemplates() {
        return ResponseEntity.ok(matchService.getAllTemplates());
    }

    @GetMapping("/match-templates/{sport}")
    public ResponseEntity<List<MatchTemplate>> getTemplatesBySport(@PathVariable String sport) {
        return ResponseEntity.ok(matchService.getTemplatesBySport(sport));
    }
}
