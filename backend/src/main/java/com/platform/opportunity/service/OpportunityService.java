package com.platform.opportunity.service;

import com.platform.opportunity.entity.Opportunity;
import com.platform.opportunity.exception.ResourceNotFoundException;
import com.platform.opportunity.repository.OpportunityRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class OpportunityService {

    private final OpportunityRepository opportunityRepository;

    public OpportunityService(OpportunityRepository opportunityRepository) {
        this.opportunityRepository = opportunityRepository;
    }

    public List<Opportunity> getAllOpportunities(String search, String category, String sortBy) {
        Sort sort = Sort.by(Sort.Direction.ASC, "deadline"); // Default sorting
        if ("deadlineDesc".equalsIgnoreCase(sortBy)) {
            sort = Sort.by(Sort.Direction.DESC, "deadline");
        } else if ("company".equalsIgnoreCase(sortBy)) {
            sort = Sort.by(Sort.Direction.ASC, "company");
        } else if ("title".equalsIgnoreCase(sortBy)) {
            sort = Sort.by(Sort.Direction.ASC, "title");
        }

        boolean hasSearch = search != null && !search.trim().isEmpty();
        boolean hasCategory = category != null && !category.trim().isEmpty();

        if (hasSearch && hasCategory) {
            // Apply both search and filter manually or fetch and sort
            return opportunityRepository.searchAndFilterOpportunities(search.trim(), category.trim());
        } else if (hasSearch) {
            return opportunityRepository.searchOpportunities(search.trim());
        } else if (hasCategory) {
            return opportunityRepository.findByCategory(category.trim());
        }

        return opportunityRepository.findAll(sort);
    }

    public Opportunity getOpportunityById(Long id) {
        return opportunityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Opportunity not found with ID: " + id));
    }

    @Transactional
    public Opportunity createOpportunity(Opportunity opportunity) {
        if (opportunityRepository.existsByLink(opportunity.getLink())) {
            throw new IllegalArgumentException("An opportunity with this URL link already exists.");
        }
        return opportunityRepository.save(opportunity);
    }

    @Transactional
    public Opportunity updateOpportunity(Long id, Opportunity updated) {
        Opportunity existing = getOpportunityById(id);

        existing.setTitle(updated.getTitle());
        existing.setCompany(updated.getCompany());
        existing.setCategory(updated.getCategory());
        existing.setDescription(updated.getDescription());
        existing.setRequirements(updated.getRequirements());
        existing.setDeadline(updated.getDeadline());
        existing.setLink(updated.getLink());

        return opportunityRepository.save(existing);
    }

    @Transactional
    public void deleteOpportunity(Long id) {
        Opportunity existing = getOpportunityById(id);
        opportunityRepository.delete(existing);
    }
}
