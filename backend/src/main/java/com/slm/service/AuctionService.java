package com.slm.service;

import com.slm.model.AuctionBid;
import com.slm.model.Team;
import com.slm.model.User;
import com.slm.model.enums.AuctionStatus;
import com.slm.repository.AuctionBidRepository;
import com.slm.repository.TeamPlayerRepository;
import com.slm.repository.TeamRepository;
import com.slm.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuctionService {

    private final AuctionBidRepository bidRepository;
    private final UserRepository userRepository;
    private final TeamRepository teamRepository;
    private final TeamPlayerRepository teamPlayerRepository;

    public AuctionService(AuctionBidRepository bidRepository, UserRepository userRepository,
                          TeamRepository teamRepository, TeamPlayerRepository teamPlayerRepository) {
        this.bidRepository = bidRepository;
        this.userRepository = userRepository;
        this.teamRepository = teamRepository;
        this.teamPlayerRepository = teamPlayerRepository;
    }

    public List<AuctionBid> getAllBids() {
        return bidRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<AuctionBid> getBidsByPlayer(Long playerId) {
        return bidRepository.findByPlayerId(playerId);
    }

    public List<AuctionBid> getBidsByTeam(Long teamId) {
        return bidRepository.findByTeamId(teamId);
    }

    public List<AuctionBid> getBidsByBidder(Long bidderId) {
        return bidRepository.findByBidderId(bidderId);
    }

    public AuctionBid placeBid(Long playerId, Long teamId, Long bidderId, Double amount) {
        User player = userRepository.findById(playerId)
                .orElseThrow(() -> new RuntimeException("Player not found"));
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        User bidder = userRepository.findById(bidderId)
                .orElseThrow(() -> new RuntimeException("Bidder not found"));

        // Check if player is already on a team
        List<com.slm.model.TeamPlayer> existingAssignments = teamPlayerRepository.findByPlayerId(playerId);
        if (!existingAssignments.isEmpty()) {
            String teamName = existingAssignments.get(0).getTeamId().toString();
            // Try to get actual team name
            try {
                Team existingTeam = teamRepository.findById(existingAssignments.get(0).getTeamId()).orElse(null);
                if (existingTeam != null) teamName = existingTeam.getName();
            } catch (Exception ignored) {}
            throw new RuntimeException("This player is already on team '" + teamName + "' and cannot be bid on");
        }

        // Validate bid amount >= base price
        Double basePrice = player.getBasePrice() != null ? player.getBasePrice() : 0.0;
        if (amount < basePrice) {
            throw new RuntimeException("Bid amount must be at least the player's base price: ₹" + basePrice.longValue());
        }

        if (amount <= 0) {
            throw new RuntimeException("Bid amount must be positive");
        }

        if (team.getRemainingBudget() < amount) {
            throw new RuntimeException("Insufficient team budget. Remaining: " + team.getRemainingBudget());
        }

        AuctionBid bid = new AuctionBid(playerId, player.getName(), teamId, team.getName(), bidderId, bidder.getName(), amount);
        return bidRepository.save(bid);
    }

    @Transactional
    public AuctionBid updateBidStatus(Long bidId, AuctionStatus status) {
        AuctionBid bid = bidRepository.findById(bidId)
                .orElseThrow(() -> new RuntimeException("Bid not found"));
        bid.setStatus(status);
        bid = bidRepository.save(bid);

        // When a bid is approved (WON), auto-cancel all other ACTIVE bids for the same player
        if (status == AuctionStatus.WON) {
            List<AuctionBid> otherBids = bidRepository.findByPlayerId(bid.getPlayerId());
            for (AuctionBid otherBid : otherBids) {
                if (!otherBid.getId().equals(bidId) && otherBid.getStatus() == AuctionStatus.ACTIVE) {
                    otherBid.setStatus(AuctionStatus.CANCELLED);
                    bidRepository.save(otherBid);
                }
            }
        }

        return bid;
    }

    public long getTotalAuctionRevenue() {
        return bidRepository.findByStatus(AuctionStatus.WON).stream()
                .mapToLong(bid -> bid.getAmount().longValue())
                .sum();
    }
}
