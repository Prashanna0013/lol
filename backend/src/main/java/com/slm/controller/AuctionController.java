package com.slm.controller;

import com.slm.config.JwtUtil;
import com.slm.model.AuctionBid;
import com.slm.model.enums.AuctionStatus;
import com.slm.service.AuctionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auctions")
public class AuctionController {

    private final AuctionService auctionService;
    private final JwtUtil jwtUtil;

    public AuctionController(AuctionService auctionService, JwtUtil jwtUtil) {
        this.auctionService = auctionService;
        this.jwtUtil = jwtUtil;
    }

    @GetMapping
    public ResponseEntity<List<AuctionBid>> getAllBids() {
        return ResponseEntity.ok(auctionService.getAllBids());
    }

    @GetMapping("/player/{playerId}")
    public ResponseEntity<List<AuctionBid>> getBidsByPlayer(@PathVariable Long playerId) {
        return ResponseEntity.ok(auctionService.getBidsByPlayer(playerId));
    }

    @GetMapping("/team/{teamId}")
    public ResponseEntity<List<AuctionBid>> getBidsByTeam(@PathVariable Long teamId) {
        return ResponseEntity.ok(auctionService.getBidsByTeam(teamId));
    }

    @GetMapping("/bidder/{bidderId}")
    public ResponseEntity<List<AuctionBid>> getBidsByBidder(@PathVariable Long bidderId) {
        return ResponseEntity.ok(auctionService.getBidsByBidder(bidderId));
    }

    @PostMapping("/bid")
    public ResponseEntity<AuctionBid> placeBid(@RequestBody Map<String, Object> body,
                                                @RequestHeader("Authorization") String authHeader) {
        String token = authHeader.substring(7);
        Long bidderId = jwtUtil.getUserIdFromToken(token);
        Long playerId = Long.valueOf(body.get("playerId").toString());
        Long teamId = Long.valueOf(body.get("teamId").toString());
        Double amount = Double.valueOf(body.get("amount").toString());
        return ResponseEntity.ok(auctionService.placeBid(playerId, teamId, bidderId, amount));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<AuctionBid> updateBidStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        AuctionStatus status = AuctionStatus.valueOf(body.get("status").toUpperCase());
        return ResponseEntity.ok(auctionService.updateBidStatus(id, status));
    }
}
