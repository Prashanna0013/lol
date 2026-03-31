package com.slm.service;

import com.slm.model.Match;
import com.slm.model.MatchTemplate;
import com.slm.model.Team;
import com.slm.model.enums.MatchStatus;
import com.slm.repository.MatchRepository;
import com.slm.repository.MatchTemplateRepository;
import com.slm.repository.TeamRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MatchService {

    private final MatchRepository matchRepository;
    private final MatchTemplateRepository templateRepository;
    private final TeamRepository teamRepository;

    public MatchService(MatchRepository matchRepository, MatchTemplateRepository templateRepository, TeamRepository teamRepository) {
        this.matchRepository = matchRepository;
        this.templateRepository = templateRepository;
        this.teamRepository = teamRepository;
    }

    public List<Match> getAllMatches() {
        return matchRepository.findAllByOrderByMatchDateDesc();
    }

    public Match getMatchById(Long id) {
        return matchRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Match not found with id: " + id));
    }

    public List<Match> getMatchesByTeamId(Long teamId) {
        return matchRepository.findByTeamId(teamId);
    }

    public Match createMatch(Match match) {
        // Resolve team names
        if (match.getTeam1Id() != null) {
            Team t1 = teamRepository.findById(match.getTeam1Id())
                    .orElseThrow(() -> new RuntimeException("Team 1 not found"));
            match.setTeam1Name(t1.getName());
        }
        if (match.getTeam2Id() != null) {
            Team t2 = teamRepository.findById(match.getTeam2Id())
                    .orElseThrow(() -> new RuntimeException("Team 2 not found"));
            match.setTeam2Name(t2.getName());
        }
        // Resolve template name
        if (match.getTemplateId() != null) {
            MatchTemplate template = templateRepository.findById(match.getTemplateId())
                    .orElseThrow(() -> new RuntimeException("Template not found"));
            match.setTemplateName(template.getName());
            if (match.getSport() == null) match.setSport(template.getSport());
        }
        if (match.getStatus() == null) match.setStatus(MatchStatus.SCHEDULED);
        return matchRepository.save(match);
    }

    public Match updateMatch(Long id, Match updatedData) {
        Match match = getMatchById(id);
        if (updatedData.getStatus() != null) match.setStatus(updatedData.getStatus());
        if (updatedData.getTeam1Score() != null) match.setTeam1Score(updatedData.getTeam1Score());
        if (updatedData.getTeam2Score() != null) match.setTeam2Score(updatedData.getTeam2Score());
        if (updatedData.getWinner() != null) match.setWinner(updatedData.getWinner());
        if (updatedData.getVenue() != null) match.setVenue(updatedData.getVenue());
        if (updatedData.getMatchDate() != null) match.setMatchDate(updatedData.getMatchDate());
        if (updatedData.getTossWinner() != null) match.setTossWinner(updatedData.getTossWinner());
        if (updatedData.getTossDecision() != null) match.setTossDecision(updatedData.getTossDecision());
        return matchRepository.save(match);
    }

    public void deleteMatch(Long id) {
        if (!matchRepository.existsById(id)) {
            throw new RuntimeException("Match not found with id: " + id);
        }
        matchRepository.deleteById(id);
    }

    public List<MatchTemplate> getAllTemplates() {
        return templateRepository.findAll();
    }

    public List<MatchTemplate> getTemplatesBySport(String sport) {
        return templateRepository.findBySport(sport);
    }

    public long getMatchCount() {
        return matchRepository.count();
    }
}
