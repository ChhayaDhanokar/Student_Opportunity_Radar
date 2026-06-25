# Detailed Skill Gap and Learning Path Generator

LEARNING_RESOURCES = {
    "react": {
        "title": "React JS Development Path",
        "duration": "10-15 hours",
        "resources": [
            {"name": "Official React Documentation", "url": "https://react.dev/"},
            {"name": "Scrimba Free React Course", "url": "https://scrimba.com/learn/learnreact"}
        ],
        "project": "Build a Task Management dashboard using hooks, custom state providers, and tailwind styling."
    },
    "spring boot": {
        "title": "Java Spring Boot Backend Path",
        "duration": "15-20 hours",
        "resources": [
            {"name": "Spring Boot Reference Guide", "url": "https://spring.io/projects/spring-boot"},
            {"name": "Baeldung Spring Boot Tutorials", "url": "https://www.baeldung.com/spring-boot-tutorials"}
        ],
        "project": "Build a REST API application featuring Spring Security, JPA relationships, and Docker deployments."
    },
    "docker": {
        "title": "Docker Containerization Path",
        "duration": "5-8 hours",
        "resources": [
            {"name": "Docker Getting Started Guide", "url": "https://docs.docker.com/get-started/"},
            {"name": "Docker Tutorial for Beginners (YouTube)", "url": "https://www.youtube.com/watch?v=pTFZFxd4hOI"}
        ],
        "project": "Dockerize a multi-container app consisting of a Node/Python backend and a Postgres database."
    },
    "kubernetes": {
        "title": "Kubernetes Container Orchestration",
        "duration": "10-14 hours",
        "resources": [
            {"name": "Kubernetes Basics", "url": "https://kubernetes.io/docs/tutorials/kubernetes-basics/"},
            {"name": "KubeAcademy by VMware", "url": "https://kube.academy/"}
        ],
        "project": "Write deployment manifests, service maps, and configs to deploy a scalable frontend/backend application."
    },
    "python": {
        "title": "Python Programming & Automation",
        "duration": "8-12 hours",
        "resources": [
            {"name": "Python.org Tutorial", "url": "https://docs.python.org/3/tutorial/"},
            {"name": "Automate the Boring Stuff with Python", "url": "https://automatetheboringstuff.com/"}
        ],
        "project": "Write script crawlers to automate data collection and structure output into JSON format."
    },
    "java": {
        "title": "Java Programming & OOP Principles",
        "duration": "12-18 hours",
        "resources": [
            {"name": "Oracle Java Tutorials", "url": "https://docs.oracle.com/javase/tutorial/"},
            {"name": "Java Programming by University of Helsinki (MOOC)", "url": "https://java-programming.mooc.fi/"}
        ],
        "project": "Build an Object-Oriented Command-Line Student Management System utilizing files/databases."
    },
    "aws": {
        "title": "Amazon Web Services (AWS) Deployment",
        "duration": "10-15 hours",
        "resources": [
            {"name": "AWS Getting Started Tutorials", "url": "https://aws.amazon.com/getting-started/"},
            {"name": "freeCodeCamp AWS Cloud Practitioner Course", "url": "https://www.youtube.com/watch?v=SOTamWGuqXs"}
        ],
        "project": "Deploy a secure web application utilizing EC2 instances, S3 buckets, and RDS instances with VPC configurations."
    },
    "postgresql": {
        "title": "Relational Databases & SQL",
        "duration": "6-10 hours",
        "resources": [
            {"name": "PostgreSQL Tutorial", "url": "https://www.postgresqltutorial.com/"},
            {"name": "SQLZoo Interactive Exercises", "url": "https://sqlzoo.net/"}
        ],
        "project": "Write complex analytical SQL queries (joins, aggregations, CTEs) on ecommerce database schemas."
    },
    "machine learning": {
        "title": "Machine Learning Foundations",
        "duration": "20-30 hours",
        "resources": [
            {"name": "Andrew Ng's Machine Learning Specialization", "url": "https://www.coursera.org/specializations/machine-learning-introduction"},
            {"name": "Scikit-Learn User Guide", "url": "https://scikit-learn.org/stable/user_guide.html"}
        ],
        "project": "Develop and evaluate housing price prediction models using regression algorithms on tabular datasets."
    }
}

DEFAULT_RESOURCE_TEMPLATE = {
    "duration": "5-10 hours",
    "resources": [
        {"name": "Google Search & Developer Documentation", "url": "https://www.google.com"},
        {"name": "freeCodeCamp Learning Guides", "url": "https://www.freecodecamp.org/"}
    ],
    "project": "Explore the official documentation and build a lightweight proof-of-concept application to apply your skills."
}

def analyze_gap(user_skills_list, required_skills_list):
    """
    Computes skills missing and generates a structured learning path map.
    """
    user_skills = {s.strip().lower() for s in user_skills_list if s.strip()}
    req_skills = {s.strip().lower() for s in required_skills_list if s.strip()}
    
    missing_skills = list(req_skills - user_skills)
    learning_path = []
    
    for skill in missing_skills:
        # Match standard learning resource
        resource = LEARNING_RESOURCES.get(skill)
        if not resource:
            # Fallback template
            resource = {
                "title": f"{skill.capitalize()} Learning Module",
                "duration": DEFAULT_RESOURCE_TEMPLATE["duration"],
                "resources": DEFAULT_RESOURCE_TEMPLATE["resources"],
                "project": DEFAULT_RESOURCE_TEMPLATE["project"]
            }
        else:
            resource = resource.copy()
            
        resource["skill"] = skill
        learning_path.append(resource)
        
    return {
        "missing_skills": missing_skills,
        "learning_path": learning_path
    }
