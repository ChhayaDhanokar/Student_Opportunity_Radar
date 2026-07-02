package com.platform.opportunity.controller;

import com.platform.opportunity.entity.Application;
import com.platform.opportunity.entity.Opportunity;
import com.platform.opportunity.entity.User;
import com.platform.opportunity.service.ApplicationService;
import com.platform.opportunity.service.BookmarkService;
import com.platform.opportunity.service.OpportunityService;
import com.platform.opportunity.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/opportunities")
public class OpportunityController {

    private final OpportunityService opportunityService;
    private final BookmarkService bookmarkService;
    private final ApplicationService applicationService;
    private final UserService userService;

    public OpportunityController(OpportunityService opportunityService,
                                 BookmarkService bookmarkService,
                                 ApplicationService applicationService,
                                 UserService userService) {
        this.opportunityService = opportunityService;
        this.bookmarkService = bookmarkService;
        this.applicationService = applicationService;
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<List<Opportunity>> getAllOpportunities(
            Principal principal,
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "sortBy", required = false) String sortBy) {
        List<Opportunity> list = opportunityService.getAllOpportunities(search, category, sortBy);
        annotateBookmarks(list, principal);
        return ResponseEntity.ok(list);
    }

    private void annotateBookmarks(List<Opportunity> opportunities, Principal principal) {
        if (principal == null || opportunities == null || opportunities.isEmpty()) {
            return;
        }
        User user = userService.getUserByEmail(principal.getName());
        java.util.Set<Long> bookmarkedIds = bookmarkService.getBookmarkedOpportunityIds(user);
        opportunities.forEach(opp -> opp.setBookmarked(bookmarkedIds.contains(opp.getId())));
    }

    @GetMapping("/saved")
    public ResponseEntity<List<Opportunity>> getSavedOpportunities(Principal principal) {
        User user = userService.getUserByEmail(principal.getName());
        List<Opportunity> list = bookmarkService.getSavedOpportunities(user);
        list.forEach(opp -> opp.setBookmarked(true));
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Opportunity> getOpportunityById(Principal principal, @PathVariable Long id) {
        Opportunity opportunity = opportunityService.getOpportunityById(id);
        if (principal != null) {
            User user = userService.getUserByEmail(principal.getName());
            opportunity.setBookmarked(bookmarkService.isBookmarked(user, id));
        }
        return ResponseEntity.ok(opportunity);
    }

    @PostMapping("/{id}/bookmark")
    public ResponseEntity<Map<String, String>> bookmarkOpportunity(Principal principal, @PathVariable Long id) {
        User user = userService.getUserByEmail(principal.getName());
        bookmarkService.saveOpportunity(user, id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Opportunity bookmarked successfully.");
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}/bookmark")
    public ResponseEntity<Map<String, String>> removeBookmark(Principal principal, @PathVariable Long id) {
        User user = userService.getUserByEmail(principal.getName());
        bookmarkService.removeBookmark(user, id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Opportunity bookmark removed successfully.");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/bookmark-status")
    public ResponseEntity<Map<String, Boolean>> getBookmarkStatus(Principal principal, @PathVariable Long id) {
        User user = userService.getUserByEmail(principal.getName());
        boolean bookmarked = bookmarkService.isBookmarked(user, id);
        Map<String, Boolean> response = new HashMap<>();
        response.put("bookmarked", bookmarked);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/apply")
    public ResponseEntity<Application> applyOpportunity(
            Principal principal,
            @PathVariable Long id,
            @RequestParam(value = "status", defaultValue = "Applied") String status) {
        User user = userService.getUserByEmail(principal.getName());
        Application application = applicationService.updateApplicationStatus(user, id, status);
        return ResponseEntity.ok(application);
    }

    @GetMapping("/{id}/apply-status")
    public ResponseEntity<Map<String, String>> getApplyStatus(Principal principal, @PathVariable Long id) {
        User user = userService.getUserByEmail(principal.getName());
        Optional<Application> app = applicationService.getApplication(user, id);
        Map<String, String> response = new HashMap<>();
        response.put("status", app.map(Application::getStatus).orElse("Not Applied"));
        return ResponseEntity.ok(response);
    }
}
