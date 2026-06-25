package com.platform.opportunity.config;

import com.platform.opportunity.entity.Opportunity;
import com.platform.opportunity.entity.User;
import com.platform.opportunity.repository.OpportunityRepository;
import com.platform.opportunity.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Arrays;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final OpportunityRepository opportunityRepository;
    private final PasswordEncoder passwordEncoder;

    public DatabaseSeeder(UserRepository userRepository,
                          OpportunityRepository opportunityRepository,
                          PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.opportunityRepository = opportunityRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {
            seedUsers();
        }
        if (opportunityRepository.count() == 0) {
            seedOpportunities();
        }
    }

    private void seedUsers() {
        System.out.println("Seeding users database...");

        // Admin User (password: admin123)
        User admin = new User();
        admin.setName("System Administrator");
        admin.setEmail("admin@platform.com");
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setBranch("Computer Science");
        admin.setYear(4);
        admin.setCgpa(9.8);
        admin.setSkills("Java, Python, PostgreSQL, Spring Boot, System Design");
        admin.setInterests("Administration, Architecture");
        admin.setRole("ROLE_ADMIN");

        // Student User (password: student123)
        User student = new User();
        student.setName("Jane Doe");
        student.setEmail("student@platform.com");
        student.setPassword(passwordEncoder.encode("student123"));
        student.setBranch("Information Technology");
        student.setYear(3);
        student.setCgpa(8.75);
        student.setSkills("Java, JavaScript, React, HTML, CSS");
        student.setInterests("Web Development, Artificial Intelligence");
        student.setRole("ROLE_STUDENT");

        userRepository.saveAll(Arrays.asList(admin, student));
        System.out.println("Database users seeded successfully.");
    }

    private void seedOpportunities() {
        System.out.println("Seeding opportunities database...");

        LocalDateTime now = LocalDateTime.now();

        Opportunity opp1 = new Opportunity();
        opp1.setTitle("Software Engineering Intern");
        opp1.setCompany("Google");
        opp1.setCategory("Internship");
        opp1.setDescription("Work with modern web application engineering teams to design next generation interfaces and systems.");
        opp1.setRequirements("Java, Python, Algorithms, Data Structures");
        opp1.setDeadline(now.plusDays(14));
        opp1.setLink("https://careers.google.com/internship-swe");

        Opportunity opp2 = new Opportunity();
        opp2.setTitle("Backend Developer");
        opp2.setCompany("Amazon");
        opp2.setCategory("Job");
        opp2.setDescription("Build high throughput distributed services supporting retail checkout API platforms.");
        opp2.setRequirements("Java, Spring Boot, AWS, SQL, Docker");
        opp2.setDeadline(now.plusDays(30));
        opp2.setLink("https://amazon.jobs/backend-developer-role");

        Opportunity opp3 = new Opportunity();
        opp3.setTitle("Smart India Hackathon 2026");
        opp3.setCompany("Government of India");
        opp3.setCategory("Hackathon");
        opp3.setDescription("National level hackathon seeking creative solutions for digital governance and resource optimization.");
        opp3.setRequirements("React, Node.js, Python, Flask, MongoDB");
        opp3.setDeadline(now.plusDays(10));
        opp3.setLink("https://sih.gov.in/hackathon-2026");

        Opportunity opp4 = new Opportunity();
        opp4.setTitle("Graduate Fellowship Program");
        opp4.setCompany("Stanford University");
        opp4.setCategory("Scholarship");
        opp4.setDescription("Fully funded academic scholarship fellowship for outstanding STEM graduate students.");
        opp4.setRequirements("Research, Academic Excellence, Writing");
        opp4.setDeadline(now.plusDays(45));
        opp4.setLink("https://fellowships.stanford.edu/grad-2026");

        Opportunity opp5 = new Opportunity();
        opp5.setTitle("Global Algorithmic Coding Challenge");
        opp5.setCompany("LeetCode");
        opp5.setCategory("Competition");
        opp5.setDescription("Compete with developers worldwide on challenging algorithmic and dynamic programming problems.");
        opp5.setRequirements("C++, Java, Python, Competitive Programming");
        opp5.setDeadline(now.plusDays(5));
        opp5.setLink("https://leetcode.com/global-contest-2026");

        Opportunity opp6 = new Opportunity();
        opp6.setTitle("Generative AI Workshop");
        opp6.setCompany("NVIDIA");
        opp6.setCategory("Workshop");
        opp6.setDescription("Hands-on bootcamp training for setting up local LLM pipelines and embedding models.");
        opp6.setRequirements("Python, PyTorch, Deep Learning, GPU Computing");
        opp6.setDeadline(now.plusDays(3));
        opp6.setLink("https://nvidia.com/workshops/gen-ai");

        Opportunity opp7 = new Opportunity();
        opp7.setTitle("Frontend Developer Intern");
        opp7.setCompany("Meta");
        opp7.setCategory("Internship");
        opp7.setDescription("Develop user experiences on Core Products using React, React Native, and web optimization practices.");
        opp7.setRequirements("React, JavaScript, CSS, TypeScript, HTML");
        opp7.setDeadline(now.plusDays(20));
        opp7.setLink("https://careers.meta.com/frontend-intern");

        Opportunity opp8 = new Opportunity();
        opp8.setTitle("Associate Cloud Engineer");
        opp8.setCompany("Microsoft");
        opp8.setCategory("Job");
        opp8.setDescription("Accelerate cloud infrastructure adoption for enterprise customers using Azure.");
        opp8.setRequirements("Azure, Terraform, Bash, Python, Networking");
        opp8.setDeadline(now.plusDays(25));
        opp8.setLink("https://careers.microsoft.com/cloud-engineer-2026");

        opportunityRepository.saveAll(Arrays.asList(opp1, opp2, opp3, opp4, opp5, opp6, opp7, opp8));
        System.out.println("Database opportunities seeded successfully.");
    }
}
