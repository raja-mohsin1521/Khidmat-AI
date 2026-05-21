import google.generativeai as genai
from backend.config import settings
import os
import json
import time

genai.configure(api_key=settings.GEMINI_API_KEY)

def start_tuning():
    dataset_path = "data/training_prepared/intent_tuning.jsonl"
    
    print(f"Reading dataset from {dataset_path}...")
    training_data = []
    with open(dataset_path, "r", encoding="utf-8") as f:
        for line in f:
            training_data.append(json.loads(line))
    
    # Limit to 500 for a faster hackathon-ready tuning job if needed, 
    # but the user said 2000, so we'll try the full set.
    print(f"Total training examples: {len(training_data)}")

    model_name = f"khidmatai-intent-{int(time.time())}"
    
    print(f"Initiating tuning job for model: {model_name}...")
    try:
        operation = genai.create_tuned_model(
            source_model="models/gemini-1.5-flash-001-tuning",
            training_data=training_data,
            id=model_name,
            epoch_count=3,
            batch_size=4,
            learning_rate=0.001,
        )
        print(f"Tuning operation started! ID: {operation.name}")
        print("This may take 15-30 minutes. You can check status in Google AI Studio.")
    except Exception as e:
        print(f"Error starting tuning job: {e}")
        print("\nNote: Fine-tuning might require a Project-level API key or specific GCP project configuration.")

if __name__ == "__main__":
    start_tuning()
