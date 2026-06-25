from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Union, Dict, Any
import resume_parser
import recommender
import skill_gap

app = FastAPI(
    title="Student Opportunity Intelligence Platform - AI Service",
    description="Resume parsing, match score calculation, and skill gap suggestions",
    version="1.0.0"
)

# Enable CORS for communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class OpportunityMatchRequest(BaseModel):
    user_profile: Dict[str, Any]      # {skills: str, branch: str, interests: str}
    opportunity: Dict[str, Any]       # {requirements: str, category: str, title: str, description: str}

class SkillGapRequest(BaseModel):
    user_skills: List[str]
    required_skills: List[str]

@app.get("/health")
def health_check():
    return {"status": "UP", "service": "AI Engine"}

@app.post("/ai/parse-resume")
async def parse_resume_endpoint(file: UploadFile = File(...)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    
    try:
        pdf_bytes = await file.read()
        parsed_data = resume_parser.parse_resume(pdf_bytes)
        return parsed_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse resume: {str(e)}")

@app.post("/ai/match-score")
def match_score_endpoint(payload: OpportunityMatchRequest):
    try:
        result = recommender.calculate_match(payload.user_profile, payload.opportunity)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Match calculation error: {str(e)}")

@app.post("/ai/gap-analysis")
def gap_analysis_endpoint(payload: SkillGapRequest):
    try:
        result = skill_gap.analyze_gap(payload.user_skills, payload.required_skills)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Skill gap analysis error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
