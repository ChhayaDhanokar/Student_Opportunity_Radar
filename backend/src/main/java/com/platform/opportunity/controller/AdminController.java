package com.platform.opportunity.controller;

import com.platform.opportunity.entity.Opportunity;
import com.platform.opportunity.entity.User;
import com.platform.opportunity.repository.ApplicationRepository;
import com.platform.opportunity.repository.OpportunityRepository;
import com.platform.opportunity.repository.UserRepository;
import com.platform.opportunity.service.OpportunityService;
import com.platform.opportunity.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final OpportunityService opportunityService;
    private final UserService userService;
    private final UserRepository userRepository;
    private final OpportunityRepository opportunityRepository;
    private final ApplicationRepository applicationRepository;

    public AdminController(OpportunityService opportunityService,
                           UserService userService,
                           UserRepository userRepository,
                           OpportunityRepository opportunityRepository,
                           ApplicationRepository applicationRepository) {
        this.opportunityService = opportunityService;
        this.userService = userService;
        this.userRepository = userRepository;
        this.opportunityRepository = opportunityRepository;
        this.applicationRepository = applicationRepository;
    }

    @PostMapping("/opportunities")
    public ResponseEntity<Opportunity> addOpportunity(@Valid @RequestBody Opportunity opportunity) {
        Opportunity created = opportunityService.createOpportunity(opportunity);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/opportunities/{id}")
    public ResponseEntity<Opportunity> editOpportunity(@PathVariable Long id, @Valid @RequestBody Opportunity opportunity) {
        Opportunity updated = opportunityService.updateOpportunity(id, opportunity);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/opportunities/{id}")
    public ResponseEntity<Map<String, String>> deleteOpportunity(@PathVariable Long id) {
        opportunityService.deleteOpportunity(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Opportunity deleted successfully.");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        // Return all users, mask passwords for security
        List<User> users = userRepository.findAll().stream()
                .peek(u -> u.setPassword("[PROTECTED]"))
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getSystemStats() {
        Map<String, Object> stats = new HashMap<>();

        long totalUsers = userRepository.count();
        long totalOpportunities = opportunityRepository.count();

        // Calculate opportunity distribution by category
        List<Opportunity> allOpps = opportunityRepository.findAll();
        Map<String, Long> categoryStats = allOpps.stream()
                .collect(Collectors.groupingBy(Opportunity::getCategory, Collectors.counting()));

        // Calculate application status stats
        Map<String, Long> applicationStats = applicationRepository.findAll().stream()
                .collect(Collectors.groupingBy(com.platform.opportunity.entity.Application::getStatus, Collectors.counting()));

        // Calculate average CGPA
        List<User> students = userRepository.findAll().stream()
                .filter(u -> "ROLE_STUDENT".equalsIgnoreCase(u.getRole()))
                .collect(Collectors.toList());
        double avgCgpa = students.stream()
                .filter(u -> u.getCgpa() != null)
                .mapToDouble(User::getCgpa)
                .average()
                .orElse(0.0);

        stats.put("totalUsers", totalUsers);
        stats.put("totalOpportunities", totalOpportunities);
        stats.put("categoryBreakdown", categoryStats);
        stats.put("applicationStatusBreakdown", applicationStats);
        stats.put("averageCgpa", Math.round(avgCgpa * 100.0) / 100.0);

        return ResponseEntity.ok(stats);
    }
}
