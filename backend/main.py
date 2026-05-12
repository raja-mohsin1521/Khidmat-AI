from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from agents.intent_agent import IntentAgent
from backend.config import settings

app = FastAPI(title="KhidmatAI Backend", version="0.1")

# Initialize IntentAgent
intent_agent = IntentAgent()

class ParseRequest(BaseModel):
    query: str

@app.get("/health")
async def health_check():
    return {
        "status": "ok", 
        "version": "0.1", 
        "model": "gemini-2.0-flash",
        "environment": settings.ENVIRONMENT
    }

@app.post("/parse")
async def parse_intent(request: ParseRequest):
    if not request.query:
        raise HTTPException(status_code=400, detail="Query cannot be empty")
    
    result = intent_agent.parse(request.query)
    return result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
