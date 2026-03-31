package com.slm.service;

import com.slm.model.AuctionBid;
import com.slm.model.Team;
import com.slm.model.User;
import com.slm.model.enums.AuctionStatus;
import com.slm.repository.AuctionBidRepository;
import com.slm.repository.TeamRepository;
import com.slm.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuctionService {

    private final AuctionBidRepository bidRepository;
    private final UserRepository userRepository;
    private final TeamRepository teamRepository;

    public AuctionService(AuctionBidRepository bidRepository, UserRepository userRepository, TeamRepository teamRepository) {
        this.bidRepository = bidRepository;
        this.userRepository = userRepository;
        this.teamRepository = teamRepository;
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

        if (amount <= 0) {
            throw new RuntimeException("Bid amount must be positive");
        }

        if (team.getRemainingBudget() < amount) {
            throw new RuntimeException("Insufficient team budget. Remaining: " + team.getRemainingBudget());
        }

        AuctionBid bid = new AuctionBid(playerId, player.getName(), teamId, team.getName(), bidderId, bidder.getName(), amount);
        return bidRepository.save(bid);
    }

    public AuctionBid updateBidStatus(Long bidId, AuctionStatus status) {
        AuctionBid bid = bidRepository.findById(bidId)
                .orElseThrow(() -> new RuntimeException("Bid not found"));
        bid.setStatus(status);
        return bidRepository.save(bid);
    }

    public long getTotalAuctionRevenue() {
        return bidRepository.findByStatus(AuctionStatus.WON).stream()
                .mapToLong(bid -> bid.getAmount().longValue())
                .sum();
    }
}
