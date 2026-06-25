package com.platform.opportunity.repository;

import com.platform.opportunity.entity.Opportunity;
import com.platform.opportunity.entity.Recommendation;
import com.platform.opportunity.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface RecommendationRepository extends JpaRepository<Recommendation, Long> {
    List<Recommendation> findByUserOrderByMatchScoreDesc(User user);
    Optional<Recommendation> findByUserAndOpportunity(User user, Opportunity opportunity);
    void deleteByUser(User user);
}
