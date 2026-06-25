package com.platform.opportunity.controller;

import com.platform.opportunity.entity.Opportunity;
import com.platform.opportunity.entity.Recommendation;
import com.platform.opportunity.entity.User;
import com.platform.opportunity.service.AiService;
import com.platform.opportunity.service.OpportunityService;
import com.platform.opportunity.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    private final AiService aiService;
    private final UserService userService;
    private final OpportunityService opportunityService;

    public RecommendationController(AiService aiService, UserService userService, OpportunityService opportunityService) {
        this.aiService = aiService;
        this.userService = userService;
        this.opportunityService = opportunityService;
    }

    @GetMapping
    public ResponseEntity<List<Recommendation>> getRecommendations(Principal principal) {
        User user = userService.getUserByEmail(principal.getName());
        List<Recommendation> recommendations = aiService.getRecommendationsForUser(user);
        return ResponseEntity.ok(recommendations);
    }

    @PostMapping("/recalculate")
    public ResponseEntity<List<Recommendation>> recalculateRecommendations(Principal principal) {
        User user = userService.getUserByEmail(principal.getName());
        List<Recommendation> recommendations = aiService.generatePersonalizedRecommendations(user);
        return ResponseEntity.ok(recommendations);
    }

    @GetMapping("/{oppId}/gap-analysis")
    public ResponseEntity<Map<String, Object>> getOpportunityGapAnalysis(Principal principal, @PathVariable Long oppId) {
        User user = userService.getUserByEmail(principal.getName());
        Opportunity opportunity = opportunityService.getOpportunityById(oppId);
        
        Map<String, Object> analysis = aiService.getGapAnalysis(user, opportunity);
        
        // Also fetch the match score to return alongside gap analysis
        Map<String, Object> matchResult = aiService.getMatchScore(user, opportunity);
        analysis.put("match_score", matchResult.get("match_score"));
        analysis.put("reason", matchResult.get("reason"));
        
        return ResponseEntity.ok(analysis);
    }
}
