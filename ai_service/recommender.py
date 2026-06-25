import re

def parse_csv_string(csv_str):
    if not csv_str:
        return set()
    # Split by comma or semicolon, trim whitespaces, convert to lowercase
    items = re.split(r'[,;]+', csv_str)
    return {item.strip().lower() for item in items if item.strip()}

def calculate_match(user_profile, opportunity):
    """
    Calculates percentage match between student profile and opportunity.
    user_profile keys: skills (str/list), branch (str), interests (str/list)
    opportunity keys: requirements (str), category (str), title (str), description (str)
    """
    # 1. Skills overlap (70% weight)
    user_skills_raw = user_profile.get("skills", "")
    if isinstance(user_skills_raw, list):
        user_skills = {s.strip().lower() for s in user_skills_raw if s.strip()}
    else:
        user_skills = parse_csv_string(user_skills_raw)
        
    req_skills = parse_csv_string(opportunity.get("requirements", ""))
    
    skills_score = 1.0
    missing_skills = []
    
    if req_skills:
        intersection = user_skills.intersection(req_skills)
        skills_score = len(intersection) / len(req_skills)
        missing_skills = list(req_skills - user_skills)
        
    # 2. Branch overlap (15% weight)
    branch_score = 0.0
    user_branch = user_profile.get("branch", "").strip().lower()
    opp_desc = (opportunity.get("description", "") + " " + opportunity.get("title", "")).lower()
    
    # Mapping branches to general keyword matches
    branch_keywords = {
        "computer science": ["computer science", "cse", "software", "developer", "programming", "coding", "hackathon"],
        "information technology": ["information technology", "it", "web", "software", "network", "cloud", "developer"],
        "electronics": ["electronics", "embedded", "iot", "hardware", "ece", "robotics", "vlsi"],
        "mechanical": ["mechanical", "cad", "solidworks", "robotics", "manufacturing", "thermodynamics"],
        "civil": ["civil", "construction", "structure", "surveying", "cad"]
    }
    
    if user_branch:
        # Direct check in text or mapping check
        if user_branch in opp_desc:
            branch_score = 1.0
        else:
            for branch_key, keywords in branch_keywords.items():
                if branch_key in user_branch:
                    if any(kw in opp_desc for kw in keywords):
                        branch_score = 0.8
                        break
    else:
        # Default branch score if profile not filled
        branch_score = 0.5

    # 3. Interest / Category match (15% weight)
    interest_score = 0.0
    user_interests_raw = user_profile.get("interests", "")
    if isinstance(user_interests_raw, list):
        user_interests = {i.strip().lower() for i in user_interests_raw if i.strip()}
    else:
        user_interests = parse_csv_string(user_interests_raw)
        
    opp_category = opportunity.get("category", "").strip().lower()
    opp_title = opportunity.get("title", "").strip().lower()
    
    if user_interests:
        # Match category or keywords in title
        category_matched = opp_category in user_interests
        title_matched = any(interest in opp_title for interest in user_interests)
        desc_matched = any(interest in opp_desc for interest in user_interests)
        
        if category_matched:
            interest_score += 0.5
        if title_matched:
            interest_score += 0.3
        if desc_matched:
            interest_score += 0.2
    else:
        interest_score = 0.5

    # Calculate final weighted score
    final_score_pct = (skills_score * 0.70) + (branch_score * 0.15) + (interest_score * 0.15)
    final_score = int(final_score_pct * 100)
    
    # Bound check
    final_score = max(0, min(100, final_score))
    
    # Reason generation
    reasons = []
    if skills_score == 1.0 and req_skills:
        reasons.append("You have 100% of the required skills.")
    elif skills_score > 0.5:
        reasons.append(f"You have a strong match of key skills ({int(skills_score*100)}% match).")
    elif req_skills:
        reasons.append(f"You are matching some requirements but could improve by learning {', '.join(missing_skills[:2])}.")
        
    if branch_score >= 0.8:
        reasons.append(f"Aligned with your academic branch ({user_profile.get('branch')}).")
        
    if interest_score >= 0.5:
        reasons.append("Matches your career interests.")
        
    reason_str = " ".join(reasons) if reasons else "Good general opportunity aligned with platform stats."
    
    return {
        "match_score": final_score,
        "missing_skills": missing_skills,
        "reason": reason_str
    }
