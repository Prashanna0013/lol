package com.slm.controller;

import com.slm.model.TeamPlayer;
import com.slm.model.Match;
import com.slm.service.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final PlayerService playerService;
    private final TeamService teamService;
    private final MatchService matchService;
    private final AuctionService auctionService;

    public AnalyticsController(PlayerService playerService, TeamService teamService,
                               MatchService matchService, AuctionService auctionService) {
        this.playerService = playerService;
        this.teamService = teamService;
        this.matchService = matchService;
        this.auctionService = auctionService;
    }

    @GetMapping("/team/{id}")
    public ResponseEntity<Map<String, Object>> getTeamAnalytics(@PathVariable Long id) {
        Map<String, Object> analytics = new HashMap<>();
        var team = teamService.getTeamById(id);
        analytics.put("team", team);
        analytics.put("players", teamService.getTeamPlayers(id));
        analytics.put("matches", matchService.getMatchesByTeamId(id));
        analytics.put("totalMatches", matchService.getMatchesByTeamId(id).size());
        analytics.put("wins", team.getWins());
        analytics.put("losses", team.getLosses());
        analytics.put("draws", team.getDraws());
        analytics.put("points", team.getPoints());
        return ResponseEntity.ok(analytics);
    }

    @GetMapping("/player/{id}")
    public ResponseEntity<Map<String, Object>> getPlayerAnalytics(@PathVariable Long id) {
        Map<String, Object> analytics = new HashMap<>();
        var player = playerService.getPlayerById(id);
        player.setPassword(null);
        analytics.put("player", player);

        List<TeamPlayer> teams = teamService.getPlayerTeams(id);
        // Enrich team data with team names
        List<Map<String, Object>> enrichedTeams = new ArrayList<>();
        List<Long> playerTeamIds = new ArrayList<>();
        for (TeamPlayer tp : teams) {
            Map<String, Object> teamData = new HashMap<>();
            teamData.put("teamId", tp.getTeamId());
            teamData.put("playerId", tp.getPlayerId());
            teamData.put("playerName", tp.getPlayerName());
            teamData.put("bidAmount", tp.getBidAmount());
            teamData.put("role", tp.getRole());
            teamData.put("joinedAt", tp.getJoinedAt());
            try {
                var team = teamService.getTeamById(tp.getTeamId());
                teamData.put("teamName", team.getName());
            } catch (Exception e) {
                teamData.put("teamName", "Team #" + tp.getTeamId());
            }
            enrichedTeams.add(teamData);
            playerTeamIds.add(tp.getTeamId());
        }
        analytics.put("teams", enrichedTeams);
        analytics.put("playerTeamIds", playerTeamIds);
        analytics.put("teamsJoined", teams.size());

        // Gather matches from all teams
        Set<Long> matchIds = new HashSet<>();
        List<Match> allMatches = new ArrayList<>();
        for (TeamPlayer tp : teams) {
            List<Match> teamMatches = matchService.getMatchesByTeamId(tp.getTeamId());
            for (Match m : teamMatches) {
                if (matchIds.add(m.getId())) {
                    allMatches.add(m);
                }
            }
        }
        analytics.put("matches", allMatches);
        analytics.put("matchesPlayed", allMatches.size());

        return ResponseEntity.ok(analytics);
    }

    @GetMapping("/system")
    public ResponseEntity<Map<String, Object>> getSystemAnalytics() {
        Map<String, Object> analytics = new HashMap<>();
        analytics.put("totalPlayers", playerService.getPlayerCount());
        analytics.put("totalUsers", playerService.getTotalUserCount());
        analytics.put("totalTeams", teamService.getAllTeams().size());
        analytics.put("totalMatches", matchService.getMatchCount());
        analytics.put("totalAuctionRevenue", auctionService.getTotalAuctionRevenue());
        return ResponseEntity.ok(analytics);
    }
}
