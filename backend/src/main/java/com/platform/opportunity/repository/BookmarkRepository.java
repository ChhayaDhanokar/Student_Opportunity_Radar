package com.platform.opportunity.repository;

import com.platform.opportunity.entity.Bookmark;
import com.platform.opportunity.entity.Opportunity;
import com.platform.opportunity.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookmarkRepository extends JpaRepository<Bookmark, Long> {
    List<Bookmark> findByUser(User user);
    Optional<Bookmark> findByUserAndOpportunity(User user, Opportunity opportunity);
    boolean existsByUserAndOpportunity(User user, Opportunity opportunity);
    void deleteByUserAndOpportunity(User user, Opportunity opportunity);
}
