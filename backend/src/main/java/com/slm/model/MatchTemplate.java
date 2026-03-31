package com.slm.model;

import jakarta.persistence.*;

@Entity
@Table(name = "match_templates")
public class MatchTemplate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String sport;

    @Column(nullable = false)
    private String name;

    private String description;

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    private String format; // e.g., "20 overs", "50 overs", "5v5"

    @Column(name = "players_per_team")
    private Integer playersPerTeam;

    private String rules;

    // Constructors
    public MatchTemplate() {}

    public MatchTemplate(String sport, String name, String description, Integer durationMinutes, String format, Integer playersPerTeam, String rules) {
        this.sport = sport;
        this.name = name;
        this.description = description;
        this.durationMinutes = durationMinutes;
        this.format = format;
        this.playersPerTeam = playersPerTeam;
        this.rules = rules;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSport() { return sport; }
    public void setSport(String sport) { this.sport = sport; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }

    public String getFormat() { return format; }
    public void setFormat(String format) { this.format = format; }

    public Integer getPlayersPerTeam() { return playersPerTeam; }
    public void setPlayersPerTeam(Integer playersPerTeam) { this.playersPerTeam = playersPerTeam; }

    public String getRules() { return rules; }
    public void setRules(String rules) { this.rules = rules; }
}
