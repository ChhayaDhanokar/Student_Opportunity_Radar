package com.platform.opportunity.repository;

import com.platform.opportunity.entity.Application;
import com.platform.opportunity.entity.Opportunity;
import com.platform.opportunity.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByUser(User user);
    Optional<Application> findByUserAndOpportunity(User user, Opportunity opportunity);
    boolean existsByUserAndOpportunity(User user, Opportunity opportunity);
}
