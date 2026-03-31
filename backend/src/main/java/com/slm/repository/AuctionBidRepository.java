package com.slm.repository;

import com.slm.model.AuctionBid;
import com.slm.model.enums.AuctionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface AuctionBidRepository extends JpaRepository<AuctionBid, Long> {
    List<AuctionBid> findByPlayerId(Long playerId);
    List<AuctionBid> findByTeamId(Long teamId);
    List<AuctionBid> findByBidderId(Long bidderId);
    List<AuctionBid> findByStatus(AuctionStatus status);
    List<AuctionBid> findAllByOrderByCreatedAtDesc();
    
    @Query("SELECT ab FROM AuctionBid ab WHERE ab.playerId = :playerId ORDER BY ab.amount DESC")
    List<AuctionBid> findTopBidsForPlayer(@Param("playerId") Long playerId);
    
    @Query("SELECT ab FROM AuctionBid ab WHERE ab.playerId = :playerId AND ab.status = 'ACTIVE' ORDER BY ab.amount DESC")
    Optional<AuctionBid> findHighestActiveBidForPlayer(@Param("playerId") Long playerId);
}
