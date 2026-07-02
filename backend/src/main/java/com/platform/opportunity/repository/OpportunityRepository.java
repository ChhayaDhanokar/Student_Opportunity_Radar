package com.platform.opportunity.repository;

import com.platform.opportunity.entity.Opportunity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OpportunityRepository extends JpaRepository<Opportunity, Long> {
    List<Opportunity> findByCategory(String category);
    
    @Query("SELECT o FROM Opportunity o WHERE " +
           "LOWER(o.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(o.company) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(o.description) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(o.requirements) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Opportunity> searchOpportunities(@Param("query") String query);

    @Query("SELECT o FROM Opportunity o WHERE o.category = :category AND ("+
           "LOWER(o.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(o.company) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(o.description) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(o.requirements) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<Opportunity> searchAndFilterOpportunities(@Param("query") String query, @Param("category") String category);

    boolean existsByLink(String link);
}
