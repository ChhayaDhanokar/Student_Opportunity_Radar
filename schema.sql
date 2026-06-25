-- Database Schema for Student Opportunity Intelligence Platform

-- Drop tables if they exist
DROP TABLE IF EXISTS recommendations CASCADE;
DROP TABLE IF EXISTS applications CASCADE;
DROP TABLE IF EXISTS bookmarks CASCADE;
DROP TABLE IF EXISTS opportunities CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    branch VARCHAR(100),
    academic_year INTEGER,
    cgpa NUMERIC(4, 2),
    skills TEXT, -- Comma-separated list of skills
    interests TEXT, -- Comma-separated interests
    user_role VARCHAR(20) DEFAULT 'ROLE_STUDENT' NOT NULL,
    resume_parsed_data TEXT -- JSON representation of parsed resume elements
);

-- Opportunities Table
CREATE TABLE opportunities (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    company VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL, -- Internship, Job, Hackathon, Scholarship, Competition, Workshop
    description TEXT NOT NULL,
    requirements TEXT NOT NULL, -- Comma-separated required skills
    deadline TIMESTAMP NOT NULL,
    link VARCHAR(255) UNIQUE NOT NULL
);

-- Bookmarks Table
CREATE TABLE bookmarks (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    opportunity_id INTEGER NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
    CONSTRAINT unique_user_opportunity_bookmark UNIQUE (user_id, opportunity_id)
);

-- Applications Table
CREATE TABLE applications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    opportunity_id INTEGER NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'Not Applied' NOT NULL, -- Not Applied, Applied, Under Review, Interview Scheduled, Selected, Rejected
    applied_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_opportunity_application UNIQUE (user_id, opportunity_id)
);

-- Recommendations Table
CREATE TABLE recommendations (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    opportunity_id INTEGER NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
    match_score INTEGER NOT NULL,
    missing_skills TEXT,
    reason TEXT,
    CONSTRAINT unique_user_opportunity_recommendation UNIQUE (user_id, opportunity_id)
);

-- Indexing for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_opportunities_category ON opportunities(category);
CREATE INDEX idx_opportunities_deadline ON opportunities(deadline);
CREATE INDEX idx_applications_user ON applications(user_id);
CREATE INDEX idx_bookmarks_user ON bookmarks(user_id);
CREATE INDEX idx_recommendations_user ON recommendations(user_id);

-- Insert Seed Data for Opportunities
INSERT INTO opportunities (title, company, category, description, requirements, deadline, link) VALUES
('Software Engineering Intern', 'Google', 'Internship', 'Work with modern web application engineering teams to design next generation interfaces and systems.', 'Java, Python, Algorithms, Data Structures', CURRENT_TIMESTAMP + INTERVAL '14 days', 'https://careers.google.com/internship-swe'),
('Backend Developer', 'Amazon', 'Job', 'Build high throughput distributed services supporting retail checkout API platforms.', 'Java, Spring Boot, AWS, SQL, Docker', CURRENT_TIMESTAMP + INTERVAL '30 days', 'https://amazon.jobs/backend-developer-role'),
('Smart India Hackathon 2026', 'Government of India', 'Hackathon', 'National level hackathon seeking creative solutions for digital governance and resource optimization.', 'React, Node.js, Python, Flask, MongoDB', CURRENT_TIMESTAMP + INTERVAL '10 days', 'https://sih.gov.in/hackathon-2026'),
('Graduate Fellowship Program', 'Stanford University', 'Scholarship', 'Fully funded academic scholarship fellowship for outstanding STEM graduate students.', 'Research, Academic Excellence, Writing', CURRENT_TIMESTAMP + INTERVAL '45 days', 'https://fellowships.stanford.edu/grad-2026'),
('Global Algorithmic Coding Challenge', 'LeetCode', 'Competition', 'Compete with developers worldwide on challenging algorithmic and dynamic programming problems.', 'C++, Java, Python, Competitive Programming', CURRENT_TIMESTAMP + INTERVAL '5 days', 'https://leetcode.com/global-contest-2026'),
('Generative AI Workshop', 'NVIDIA', 'Workshop', 'Hands-on bootcamp training for setting up local LLM pipelines and embedding models.', 'Python, PyTorch, Deep Learning, GPU Computing', CURRENT_TIMESTAMP + INTERVAL '3 days', 'https://nvidia.com/workshops/gen-ai'),
('Frontend Developer Intern', 'Meta', 'Internship', 'Develop user experiences on Core Products using React, React Native, and web optimization practices.', 'React, JavaScript, CSS, TypeScript, HTML', CURRENT_TIMESTAMP + INTERVAL '20 days', 'https://careers.meta.com/frontend-intern'),
('Associate Cloud Engineer', 'Microsoft', 'Job', 'Accelerate cloud infrastructure adoption for enterprise customers using Azure.', 'Azure, Terraform, Bash, Python, Networking', CURRENT_TIMESTAMP + INTERVAL '25 days', 'https://careers.microsoft.com/cloud-engineer-2026');

-- Seed Admin User (password is 'admin123' bcrypt-hashed: $2a$10$w8.3f6/OaI2Hk8DqT.m02.K/m5c9uF5P4bXo2Z3s7j1l9u3K6X6yS)
-- Seed Student User (password is 'student123' bcrypt-hashed: $2a$10$tM9s6Z0KzWre8Zz739z9zOe4p4bXo2Z3s7j1l9u3K6X6yS)
INSERT INTO users (name, email, password, branch, academic_year, cgpa, skills, interests, user_role) VALUES
('System Administrator', 'admin@platform.com', '$2a$10$w8.3f6/OaI2Hk8DqT.m02.K/m5c9uF5P4bXo2Z3s7j1l9u3K6X6yS', 'Computer Science', 4, 9.80, 'Java, Python, PostgreSQL, Spring Boot, System Design', 'Administration, Architecture', 'ROLE_ADMIN'),
('Jane Doe', 'student@platform.com', '$2a$10$tM9s6Z0KzWre8Zz739z9zOe4p4bXo2Z3s7j1l9u3K6X6yS', 'Information Technology', 3, 8.75, 'Java, JavaScript, React, HTML, CSS', 'Web Development, Artificial Intelligence', 'ROLE_STUDENT');
