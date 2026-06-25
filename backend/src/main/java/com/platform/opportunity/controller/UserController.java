package com.platform.opportunity.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.platform.opportunity.dto.ProfileUpdateRequest;
import com.platform.opportunity.entity.User;
import com.platform.opportunity.service.AiService;
import com.platform.opportunity.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final AiService aiService;
    private final ObjectMapper objectMapper;

    public UserController(UserService userService, AiService aiService) {
        this.userService = userService;
        this.aiService = aiService;
        this.objectMapper = new ObjectMapper();
    }

    @GetMapping("/profile")
    public ResponseEntity<User> getProfile(Principal principal) {
        User user = userService.getUserByEmail(principal.getName());
        return ResponseEntity.ok(user);
    }

    @PutMapping("/profile")
    public ResponseEntity<User> updateProfile(Principal principal, @RequestBody ProfileUpdateRequest request) {
        User updated = userService.updateProfile(principal.getName(), request);
        
        // Regenerate recommendations since skills/interests changed
        try {
            aiService.generatePersonalizedRecommendations(updated);
        } catch (Exception e) {
            System.err.println("Could not auto-update recommendations on profile update: " + e.getMessage());
        }

        return ResponseEntity.ok(updated);
    }

    @PostMapping("/profile/resume")
    public ResponseEntity<Map<String, Object>> uploadAndParseResume(
            Principal principal,
            @RequestParam("file") MultipartFile file) {
        
        User user = userService.getUserByEmail(principal.getName());
        
        // Extract features
        Map<String, Object> parsedData = aiService.parseResume(file);
        
        try {
            // Save parsed JSON metadata
            String jsonStr = objectMapper.writeValueAsString(parsedData);
            user.setResumeParsedData(jsonStr);

            // Merge parsed skills with existing user skills
            List<String> parsedSkills = (List<String>) parsedData.getOrDefault("skills", new ArrayList<>());
            
            Set<String> userSkillSet = new HashSet<>();
            if (user.getSkills() != null && !user.getSkills().trim().isEmpty()) {
                userSkillSet.addAll(Arrays.stream(user.getSkills().split(","))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .collect(Collectors.toList()));
            }

            for (String ps : parsedSkills) {
                userSkillSet.add(ps.trim());
            }

            user.setSkills(String.join(", ", userSkillSet));
            userService.updateProfile(user.getEmail(), new ProfileUpdateRequest()); // Save changes
            
            // Recalculate AI Opportunity recommendations on resume profile update
            aiService.generatePersonalizedRecommendations(user);

        } catch (Exception e) {
            System.err.println("Error saving resume parse metadata: " + e.getMessage());
        }

        return ResponseEntity.ok(parsedData);
    }
}
