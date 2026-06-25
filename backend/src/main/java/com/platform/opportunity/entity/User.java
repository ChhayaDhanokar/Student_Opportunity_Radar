package com.platform.opportunity.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    private String branch;
    @Column(name = "academic_year")
    private Integer year;
    private Double cgpa;

    @Column(columnDefinition = "TEXT")
    private String skills; // Comma-separated list

    @Column(columnDefinition = "TEXT")
    private String interests; // Comma-separated list

    @Column(name = "user_role", nullable = false)
    private String role = "ROLE_STUDENT";

    @Column(name = "resume_parsed_data", columnDefinition = "TEXT")
    private String resumeParsedData; // JSON representation of resume items

    // Default Constructor
    public User() {}

    // Parameterized Constructor
    public User(String name, String email, String password, String role) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.role = role;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getBranch() { return branch; }
    public void setBranch(String branch) { this.branch = branch; }

    public Integer getYear() { return year; }
    public void setYear(Integer year) { this.year = year; }

    public Double getCgpa() { return cgpa; }
    public void setCgpa(Double cgpa) { this.cgpa = cgpa; }

    public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }

    public String getInterests() { return interests; }
    public void setInterests(String interests) { this.interests = interests; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getResumeParsedData() { return resumeParsedData; }
    public void setResumeParsedData(String resumeParsedData) { this.resumeParsedData = resumeParsedData; }
}
