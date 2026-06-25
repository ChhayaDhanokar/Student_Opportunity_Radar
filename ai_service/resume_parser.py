import re
from pypdf import PdfReader
import io

# A comprehensive list of skills to search for
SKILL_DB = [
    "java", "python", "c++", "c#", "c", "javascript", "typescript", "html", "css",
    "react", "react native", "angular", "vue", "next.js", "node.js", "express",
    "spring boot", "spring", "hibernate", "django", "flask", "fastapi",
    "postgresql", "mysql", "mongodb", "sqlite", "oracle", "redis",
    "docker", "kubernetes", "aws", "azure", "gcp", "git", "github", "gitlab",
    "ci/cd", "jenkins", "terraform", "ansible",
    "machine learning", "deep learning", "nlp", "computer vision", "tensorflow", "pytorch",
    "pandas", "numpy", "scikit-learn", "keras", "spark", "hadoop",
    "algorithms", "data structures", "system design", "rest api", "graphql", "microservices",
    "agile", "scrum", "jira", "figma", "tailwind css", "bootstrap", "sass", "web3", "solidity"
]

def extract_text_from_pdf(pdf_bytes):
    try:
        pdf_file = io.BytesIO(pdf_bytes)
        reader = PdfReader(pdf_file)
        text = ""
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
        return text
    except Exception as e:
        print(f"Error reading PDF: {e}")
        return ""

def extract_skills(text):
    text_lower = text.lower()
    skills = []
    
    # Direct dictionary matching with word boundary checks
    for skill in SKILL_DB:
        # Escape skill name for safety in regex
        escaped_skill = re.escape(skill)
        # Use word boundaries, handling special characters like C++, Next.js, .NET, C#
        pattern = rf"\b{escaped_skill}\b"
        if "c++" in skill:
            pattern = r"\bc\+\+\b"
        elif "next.js" in skill:
            pattern = r"\bnext\.js\b"
        elif "node.js" in skill:
            pattern = r"\bnode\.js\b"
        elif "c#" in skill:
            pattern = r"\bc#\b"
            
        if re.search(pattern, text_lower):
            # Normalize display name
            skills.append(skill)
            
    return sorted(list(set(skills)))

def extract_education(text):
    education = []
    
    # Degrees patterns
    degree_patterns = [
        r"(bachelor|b\.tech|btech|b\.e|be|b\.sc|bsc|m\.tech|mtech|m\.s|ms|m\.ca|mca|phd|doctorate)\s+of?\s+[\w\s\-\.]+",
        r"degree\s+in\s+[\w\s\-\.]+",
        r"major\s+in\s+[\w\s\-\.]+"
    ]
    
    for pattern in degree_patterns:
        matches = re.finditer(pattern, text, re.IGNORECASE)
        for match in matches:
            education.append(match.group(0).strip())
            
    # Universities patterns
    univ_patterns = [
        r"[\w\s]+(university|institute|college|school|academy)[\w\s]*",
    ]
    for pattern in univ_patterns:
        matches = re.finditer(pattern, text, re.IGNORECASE)
        for match in matches:
            val = match.group(0).strip()
            # Clean up long lines
            if len(val) < 100 and len(val) > 5 and not any(kw in val.lower() for kw in ["project", "experience", "skill"]):
                education.append(val)
                
    # Extract CGPA / GPA
    gpa_match = re.search(r"\b(cgpa|gpa|pointer|percentage)\s*(?:of|is|:)?\s*([0-9\.\%]+(?:\s*/\s*10)?)", text, re.IGNORECASE)
    if gpa_match:
        education.append(f"Performance Score: {gpa_match.group(0).strip()}")
        
    return sorted(list(set(education)))

def extract_projects(text):
    projects = []
    
    # Simple regex block extraction for projects
    # Find "Projects" section and parse bullets
    project_sections = re.split(r"\b(projects|academic projects|personal projects|key projects)\b", text, flags=re.IGNORECASE)
    
    if len(project_sections) > 2:
        # The text following the "projects" header
        projects_text = project_sections[2]
        # Split by typical next headers
        next_section = re.split(r"\b(experience|skills|education|certifications|extracurriculars|languages|interests)\b", projects_text, flags=re.IGNORECASE)
        active_text = next_section[0]
        
        # Split by bullet points or empty lines
        lines = [line.strip() for line in active_text.split("\n") if line.strip()]
        current_project = ""
        for line in lines:
            # Bullet point start or strong active verb starts new project
            if line.startswith(("-", "*", "•", "▪")) or re.match(r"^[A-Z][\w\s\-]+(Platform|System|App|Application|Tool|Framework|Website|Cloner|Predictor|Analyzer|Bot)\b", line):
                if current_project:
                    projects.append(current_project)
                current_project = re.sub(r"^[\-\*•▪\s]+", "", line)
            else:
                if current_project:
                    current_project += " " + line
                else:
                    current_project = line
        if current_project:
            projects.append(current_project)
    
    # Fallback/alternative: match lines with "developed", "built", "implemented"
    if not projects:
        project_lines = re.findall(r"(?:developed|built|implemented|created|designed)\s+[\w\s\-\.\,]{10,80}", text, re.IGNORECASE)
        projects.extend(project_lines)
        
    return sorted(list(set(projects)))[:5] # limit to top 5

def extract_certifications(text):
    certs = []
    
    # List of certification keyword patterns
    cert_patterns = [
        r"aws certified\s+[\w\s\-]+",
        r"google cloud\s+[\w\s\-]+",
        r"microsoft certified\s+[\w\s\-]+",
        r"certified\s+[\w\s\-]+(developer|architect|engineer|administrator|associate)",
        r"(oracle|cisco|comptia|red hat|scrum|safe)\s+certified\s+[\w\s\-]+",
        r"certificate\s+in\s+[\w\s\-]+",
        r"completed\s+[\w\s\-]+(course|training|specialization)[\w\s\-]+(from|by|on)\s+[\w\s\-]+"
    ]
    
    for pattern in cert_patterns:
        matches = re.finditer(pattern, text, re.IGNORECASE)
        for match in matches:
            certs.append(match.group(0).strip())
            
    # Generic backup certification extraction
    generic_certs = re.findall(r"\b([\w\s\-]+certification|[\w\s\-]+certificate)\b", text, re.IGNORECASE)
    certs.extend(generic_certs)
    
    # Clean certification list
    cleaned_certs = []
    for cert in certs:
        # Filter out junk lines
        if len(cert) < 80 and len(cert) > 5 and not any(kw in cert.lower() for kw in ["project", "experience", "education"]):
            cleaned_certs.append(cert)
            
    return sorted(list(set(cleaned_certs)))[:6]

def parse_resume(pdf_bytes):
    text = extract_text_from_pdf(pdf_bytes)
    if not text:
        return {
            "skills": [],
            "education": [],
            "projects": [],
            "certifications": []
        }
        
    return {
        "skills": extract_skills(text),
        "education": extract_education(text),
        "projects": extract_projects(text),
        "certifications": extract_certifications(text)
    }
