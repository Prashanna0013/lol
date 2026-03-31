package com.slm.config;

import com.slm.model.*;
import com.slm.model.enums.MatchStatus;
import com.slm.model.enums.Role;
import com.slm.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final TeamRepository teamRepository;
    private final TeamPlayerRepository teamPlayerRepository;
    private final MatchTemplateRepository templateRepository;
    private final MatchRepository matchRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, TeamRepository teamRepository,
                      TeamPlayerRepository teamPlayerRepository, MatchTemplateRepository templateRepository,
                      MatchRepository matchRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.teamRepository = teamRepository;
        this.teamPlayerRepository = teamPlayerRepository;
        this.templateRepository = templateRepository;
        this.matchRepository = matchRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) return; // Skip if data exists

        String password = passwordEncoder.encode("password123");

        // --- Admin Users ---
        User admin1 = createUser("Admin1", "admin1@slm.com", password, Role.ADMIN);
        User admin2 = createUser("Admin2", "admin2@slm.com", password, Role.ADMIN);

        // --- Team Owners ---
        User owner1 = createUser("Owner1", "owner1@slm.com", password, Role.TEAM_OWNER);
        User owner2 = createUser("Owner2", "owner2@slm.com", password, Role.TEAM_OWNER);
        User owner3 = createUser("Owner3", "owner3@slm.com", password, Role.TEAM_OWNER);

        // --- Players ---
        User[] players = new User[12];
        String[] sports = {"CRICKET", "CRICKET", "CRICKET", "CRICKET", "CRICKET", "CRICKET",
                           "FOOTBALL", "FOOTBALL", "FOOTBALL", "FOOTBALL", "FOOTBALL", "FOOTBALL"};
        String[] skills = {"PROFESSIONAL", "ADVANCED", "INTERMEDIATE", "PROFESSIONAL", "ADVANCED", "BEGINNER",
                           "PROFESSIONAL", "ADVANCED", "INTERMEDIATE", "PROFESSIONAL", "ADVANCED", "BEGINNER"};
        double[] prices = {150000, 120000, 80000, 160000, 100000, 50000,
                           140000, 110000, 70000, 155000, 95000, 45000};

        for (int i = 0; i < 12; i++) {
            User p = new User("Player" + (i + 1), "player" + (i + 1) + "@slm.com", password, Role.PLAYER);
            p.setSport(sports[i]);
            p.setSkillLevel(skills[i]);
            p.setBasePrice(prices[i]);
            players[i] = userRepository.save(p);
        }

        // --- Teams ---
        Team team1 = new Team("Team Alpha", owner1.getId(), owner1.getName(), "CRICKET", 1000000.0);
        team1 = teamRepository.save(team1);

        Team team2 = new Team("Team Beta", owner1.getId(), owner1.getName(), "CRICKET", 900000.0);
        team2 = teamRepository.save(team2);

        Team team3 = new Team("Team Gamma", owner2.getId(), owner2.getName(), "FOOTBALL", 800000.0);
        team3 = teamRepository.save(team3);

        Team team4 = new Team("Team Delta", owner2.getId(), owner2.getName(), "FOOTBALL", 850000.0);
        team4 = teamRepository.save(team4);

        Team team5 = new Team("Team Epsilon", owner3.getId(), owner3.getName(), "CRICKET", 950000.0);
        team5 = teamRepository.save(team5);

        Team team6 = new Team("Team Zeta", owner3.getId(), owner3.getName(), "FOOTBALL", 750000.0);
        team6 = teamRepository.save(team6);

        // --- Assign Players to Teams ---
        addPlayerToTeam(team1, players[0], 150000.0, "Batsman");
        addPlayerToTeam(team1, players[1], 120000.0, "Bowler");
        addPlayerToTeam(team1, players[2], 80000.0, "All-Rounder");

        addPlayerToTeam(team2, players[3], 160000.0, "Batsman");
        addPlayerToTeam(team2, players[4], 100000.0, "Bowler");

        addPlayerToTeam(team3, players[6], 140000.0, "Striker");
        addPlayerToTeam(team3, players[7], 110000.0, "Midfielder");
        addPlayerToTeam(team3, players[8], 70000.0, "Defender");

        addPlayerToTeam(team4, players[9], 155000.0, "Striker");
        addPlayerToTeam(team4, players[10], 95000.0, "Goalkeeper");

        addPlayerToTeam(team5, players[5], 50000.0, "All-Rounder");
        addPlayerToTeam(team6, players[11], 45000.0, "Midfielder");

        // Update team stats
        updateTeamStats(team1, 3, 8, 2, 1, 650000.0);
        updateTeamStats(team2, 2, 5, 3, 0, 640000.0);
        updateTeamStats(team3, 3, 7, 1, 2, 480000.0);
        updateTeamStats(team4, 2, 4, 4, 1, 600000.0);
        updateTeamStats(team5, 1, 3, 2, 1, 900000.0);
        updateTeamStats(team6, 1, 2, 3, 0, 705000.0);

        // --- Match Templates ---
        templateRepository.save(new MatchTemplate("CRICKET", "T20", "Twenty20 format - 20 overs per side", 180, "20 overs", 11, "Standard ICC T20 rules"));
        templateRepository.save(new MatchTemplate("CRICKET", "ODI", "One Day International - 50 overs per side", 300, "50 overs", 11, "Standard ICC ODI rules"));
        templateRepository.save(new MatchTemplate("CRICKET", "Test", "Test Match - unlimited overs, 5 days", 4320, "90 overs/day", 11, "Standard ICC Test rules"));
        templateRepository.save(new MatchTemplate("FOOTBALL", "5v5", "Five-a-side football", 30, "5v5", 5, "Indoor/outdoor 5-a-side rules"));
        templateRepository.save(new MatchTemplate("FOOTBALL", "7v7", "Seven-a-side football", 50, "7v7", 7, "Standard 7-a-side rules"));
        templateRepository.save(new MatchTemplate("FOOTBALL", "11v11", "Full football match", 90, "11v11", 11, "Standard FIFA rules"));

        // --- Matches ---
        Match m1 = new Match();
        m1.setSport("CRICKET"); m1.setTemplateName("T20");
        m1.setTeam1Id(team1.getId()); m1.setTeam1Name(team1.getName());
        m1.setTeam2Id(team2.getId()); m1.setTeam2Name(team2.getName());
        m1.setMatchDate(LocalDateTime.now().plusDays(3)); m1.setVenue("Stadium A");
        m1.setStatus(MatchStatus.SCHEDULED); m1.setCreatedBy(owner1.getId());
        matchRepository.save(m1);

        Match m2 = new Match();
        m2.setSport("CRICKET"); m2.setTemplateName("ODI");
        m2.setTeam1Id(team1.getId()); m2.setTeam1Name(team1.getName());
        m2.setTeam2Id(team5.getId()); m2.setTeam2Name(team5.getName());
        m2.setMatchDate(LocalDateTime.now().minusDays(2)); m2.setVenue("Stadium B");
        m2.setStatus(MatchStatus.COMPLETED); m2.setTeam1Score("285/7"); m2.setTeam2Score("240/10");
        m2.setWinner(team1.getName()); m2.setCreatedBy(owner1.getId());
        matchRepository.save(m2);

        Match m3 = new Match();
        m3.setSport("FOOTBALL"); m3.setTemplateName("11v11");
        m3.setTeam1Id(team3.getId()); m3.setTeam1Name(team3.getName());
        m3.setTeam2Id(team4.getId()); m3.setTeam2Name(team4.getName());
        m3.setMatchDate(LocalDateTime.now().plusDays(7)); m3.setVenue("Stadium C");
        m3.setStatus(MatchStatus.SCHEDULED); m3.setCreatedBy(owner2.getId());
        matchRepository.save(m3);

        Match m4 = new Match();
        m4.setSport("FOOTBALL"); m4.setTemplateName("5v5");
        m4.setTeam1Id(team3.getId()); m4.setTeam1Name(team3.getName());
        m4.setTeam2Id(team6.getId()); m4.setTeam2Name(team6.getName());
        m4.setMatchDate(LocalDateTime.now().minusDays(5)); m4.setVenue("Indoor Arena");
        m4.setStatus(MatchStatus.COMPLETED); m4.setTeam1Score("3"); m4.setTeam2Score("1");
        m4.setWinner(team3.getName()); m4.setCreatedBy(owner2.getId());
        matchRepository.save(m4);

        Match m5 = new Match();
        m5.setSport("CRICKET"); m5.setTemplateName("T20");
        m5.setTeam1Id(team2.getId()); m5.setTeam1Name(team2.getName());
        m5.setTeam2Id(team5.getId()); m5.setTeam2Name(team5.getName());
        m5.setMatchDate(LocalDateTime.now().plusHours(2)); m5.setVenue("Stadium A");
        m5.setStatus(MatchStatus.IN_PROGRESS); m5.setTeam1Score("145/4"); m5.setTeam2Score("--");
        m5.setCreatedBy(owner1.getId());
        matchRepository.save(m5);

        System.out.println("=== Data seeding complete ===");
        System.out.println("Admin login: admin1@slm.com / password123");
        System.out.println("Owner login: owner1@slm.com / password123");
        System.out.println("Player login: player1@slm.com / password123");
    }

    private User createUser(String name, String email, String password, Role role) {
        User user = new User(name, email, password, role);
        return userRepository.save(user);
    }

    private void addPlayerToTeam(Team team, User player, Double bidAmount, String role) {
        TeamPlayer tp = new TeamPlayer(team.getId(), player.getId(), player.getName(), bidAmount, role);
        teamPlayerRepository.save(tp);
    }

    private void updateTeamStats(Team team, int playerCount, int wins, int losses, int draws, double remainingBudget) {
        team.setPlayerCount(playerCount);
        team.setWins(wins);
        team.setLosses(losses);
        team.setDraws(draws);
        team.setPoints(wins * 2 + draws);
        team.setRemainingBudget(remainingBudget);
        teamRepository.save(team);
    }
}
