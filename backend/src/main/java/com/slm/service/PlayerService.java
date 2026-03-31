package com.slm.service;

import com.slm.model.User;
import com.slm.model.enums.Role;
import com.slm.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PlayerService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public PlayerService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<User> getAllPlayers() {
        return userRepository.findByRole(Role.PLAYER);
    }

    public List<User> searchPlayers(String query) {
        return userRepository.searchPlayers(Role.PLAYER, query);
    }

    public User getPlayerById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Player not found with id: " + id));
    }

    public User updatePlayer(Long id, User updatedData) {
        User player = getPlayerById(id);
        if (updatedData.getName() != null) player.setName(updatedData.getName());
        if (updatedData.getEmail() != null) player.setEmail(updatedData.getEmail());
        if (updatedData.getSkillLevel() != null) player.setSkillLevel(updatedData.getSkillLevel());
        if (updatedData.getBasePrice() != null) player.setBasePrice(updatedData.getBasePrice());
        if (updatedData.getSport() != null) player.setSport(updatedData.getSport());
        if (updatedData.getVerified() != null) player.setVerified(updatedData.getVerified());
        return userRepository.save(player);
    }

    public void deletePlayer(Long id) {
        if (!userRepository.existsById(id)) {
            throw new RuntimeException("Player not found with id: " + id);
        }
        userRepository.deleteById(id);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public long getPlayerCount() {
        return userRepository.countByRole(Role.PLAYER);
    }

    public long getTotalUserCount() {
        return userRepository.count();
    }
}
