package com.platform.opportunity.controller;

import com.platform.opportunity.dto.StatusUpdateRequest;
import com.platform.opportunity.entity.Application;
import com.platform.opportunity.entity.User;
import com.platform.opportunity.service.ApplicationService;
import com.platform.opportunity.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationService applicationService;
    private final UserService userService;

    public ApplicationController(ApplicationService applicationService, UserService userService) {
        this.applicationService = applicationService;
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<List<Application>> getUserApplications(Principal principal) {
        User user = userService.getUserByEmail(principal.getName());
        List<Application> list = applicationService.getApplicationsByUser(user);
        return ResponseEntity.ok(list);
    }

    @PostMapping("/{oppId}")
    public ResponseEntity<Application> updateStatus(
            Principal principal,
            @PathVariable Long oppId,
            @Valid @RequestBody StatusUpdateRequest request) {
        User user = userService.getUserByEmail(principal.getName());
        Application updated = applicationService.updateApplicationStatus(user, oppId, request.getStatus());
        return ResponseEntity.ok(updated);
    }
}
