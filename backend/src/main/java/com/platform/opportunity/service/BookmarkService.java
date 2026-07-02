package com.platform.opportunity.service;

import com.platform.opportunity.entity.Bookmark;
import com.platform.opportunity.entity.Opportunity;
import com.platform.opportunity.entity.User;
import com.platform.opportunity.exception.ResourceNotFoundException;
import com.platform.opportunity.repository.BookmarkRepository;
import com.platform.opportunity.repository.OpportunityRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BookmarkService {

    private final BookmarkRepository bookmarkRepository;
    private final OpportunityRepository opportunityRepository;

    public BookmarkService(BookmarkRepository bookmarkRepository, OpportunityRepository opportunityRepository) {
        this.bookmarkRepository = bookmarkRepository;
        this.opportunityRepository = opportunityRepository;
    }

    @Transactional(readOnly = true)
    public List<Opportunity> getSavedOpportunities(User user) {
        return bookmarkRepository.findSavedOpportunitiesByUser(user);
    }

    @Transactional
    public void saveOpportunity(User user, Long opportunityId) {
        Opportunity opportunity = opportunityRepository.findById(opportunityId)
                .orElseThrow(() -> new ResourceNotFoundException("Opportunity not found with ID: " + opportunityId));

        if (bookmarkRepository.existsByUserAndOpportunity(user, opportunity)) {
            return; // Already bookmarked
        }

        Bookmark bookmark = new Bookmark(user, opportunity);
        bookmarkRepository.save(bookmark);
    }

    @Transactional
    public void removeBookmark(User user, Long opportunityId) {
        Opportunity opportunity = opportunityRepository.findById(opportunityId)
                .orElseThrow(() -> new ResourceNotFoundException("Opportunity not found with ID: " + opportunityId));

        Bookmark bookmark = bookmarkRepository.findByUserAndOpportunity(user, opportunity)
                .orElseThrow(() -> new ResourceNotFoundException("Bookmark association not found."));

        bookmarkRepository.delete(bookmark);
    }

    public boolean isBookmarked(User user, Long opportunityId) {
        return opportunityRepository.findById(opportunityId)
                .map(opp -> bookmarkRepository.existsByUserAndOpportunity(user, opp))
                .orElse(false);
    }

    public java.util.Set<Long> getBookmarkedOpportunityIds(User user) {
        return bookmarkRepository.findByUser(user).stream()
                .map(bookmark -> bookmark.getOpportunity().getId())
                .collect(java.util.stream.Collectors.toSet());
    }
}
