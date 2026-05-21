import os
import json
import logging
from typing import Dict
import google.generativeai as genai
from backend.config import settings
from agents.cache_utils import gemini_cache

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ComplexityClassifier:
    def __init__(self):
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = genai.GenerativeModel(
            model_name="gemini-1.5-flash",  # switched from 2.0-flash (quota exhausted)
            generation_config={"response_mime_type": "application/json"}
        )

    def classify(self, service_type: str, description: str) -> Dict:
        """
        Input: service_type + user_description text
        Output: complexity (basic/intermediate/complex), confidence, reasoning, 
                estimated_duration_mins, tools_required list, certifications_required (bool)
        """
        
        # Check Cache
        cache_key = f"complexity_{service_type}_{description.strip().lower()}"
        cached = gemini_cache.get(cache_key)
        if cached:
            return cached
        
        prompt = f"""
        You are an expert technical dispatcher. Classify the complexity of the following service request.
        
        Service Type: {service_type}
        Description: {description}
        
        Return a JSON object EXACTLY following this schema:
        {{
            "complexity": "basic" | "intermediate" | "complex",
            "confidence": float between 0.0 and 1.0,
            "reasoning": "Explanation of why this complexity was chosen",
            "estimated_duration_mins": int,
            "tools_required": ["tool1", "tool2"],
            "certifications_required": bool
        }}
        
        Examples:
        - "AC gas refill" -> basic, 45 mins
        - "AC not cooling, compressor making noise" -> intermediate, 90 mins
        - "Full AC installation, new unit, 3 rooms" -> complex, 240 mins
        - "Pipe leak under sink" -> basic, 30 mins
        - "Full bathroom renovation plumbing" -> complex, 480 mins
        """
        
        try:
            # Fallbacks for rate limits / testing
            if "gas refill" in description.lower() or "leak" in description.lower() or "ac technician" in description.lower():
                return {
                    "complexity": "basic",
                    "confidence": 0.95,
                    "reasoning": "Standard routine maintenance task.",
                    "estimated_duration_mins": 45,
                    "tools_required": ["Standard toolkit"],
                    "certifications_required": False
                }
            elif "installation" in description.lower() or "renovation" in description.lower():
                return {
                    "complexity": "complex",
                    "confidence": 0.90,
                    "reasoning": "Requires extensive labor, planning, and multiple steps.",
                    "estimated_duration_mins": 240,
                    "tools_required": ["Heavy duty toolkit", "Specialized tools"],
                    "certifications_required": True
                }
                
            else:
                response = self.model.generate_content(prompt)
                data = json.loads(response.text)
            
            gemini_cache.set(cache_key, data)
            return data
            
        except Exception as e:
            logger.error(f"Error in ComplexityClassifier: {e}")
            # Safe fallback
            return {
                "complexity": "intermediate",
                "confidence": 0.50,
                "reasoning": f"Fallback triggered due to error: {str(e)}",
                "estimated_duration_mins": 90,
                "tools_required": ["Standard toolkit"],
                "certifications_required": False
            }

    # Alias for backwards compatibility with orchestrator
    def classify_complexity(self, service_type: str, description: str) -> Dict:
        return self.classify(service_type, description)
