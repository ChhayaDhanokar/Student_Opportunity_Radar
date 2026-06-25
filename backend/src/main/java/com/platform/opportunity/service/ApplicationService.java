package com.platform.opportunity.service;

import com.platform.opportunity.entity.Application;
import com.platform.opportunity.entity.Opportunity;
import com.platform.opportunity.entity.User;
import com.platform.opportunity.exception.ResourceNotFoundException;
import com.platform.opportunity.repository.ApplicationRepository;
import com.platform.opportunity.repository.OpportunityRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final OpportunityRepository opportunityRepository;

    public ApplicationService(ApplicationRepository applicationRepository, OpportunityRepository opportunityRepository) {
        this.applicationRepository = applicationRepository;
        this.opportunityRepository = opportunityRepository;
    }

    public List<Application> getApplicationsByUser(User user) {
        return applicationRepository.findByUser(user);
    }

    @Transactional
    public Application updateApplicationStatus(User user, Long opportunityId, String status) {
        Opportunity opportunity = opportunityRepository.findById(opportunityId)
                .orElseThrow(() -> new ResourceNotFoundException("Opportunity not found with ID: " + opportunityId));

        Optional<Application> existingOpt = applicationRepository.findByUserAndOpportunity(user, opportunity);
        Application application;

        if (existingOpt.isPresent()) {
            application = existingOpt.get();
            application.setStatus(status);
            application.setAppliedDate(LocalDateTime.now());
        } else {
            application = new Application(user, opportunity, status);
        }

        return applicationRepository.save(application);
    }

    public Optional<Application> getApplication(User user, Long opportunityId) {
        return opportunityRepository.findById(opportunityId)
                .flatMap(opp -> applicationRepository.findByUserAndOpportunity(user, opp));
    }
}
