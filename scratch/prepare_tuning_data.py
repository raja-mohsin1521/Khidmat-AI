import pandas as pd
import json
import os

DATASET_PATH = r"E:\Compitition\khidmat-ai\KhidmatAI_Training_Dataset.xlsx"
OUTPUT_DIR = "data/training_prepared"
os.makedirs(OUTPUT_DIR, exist_ok=True)

def prepare_data():
    print(f"Loading {DATASET_PATH}...")
    # Load Training Data sheet
    df = pd.read_excel(DATASET_PATH, sheet_name="Training Data")
    
    print(f"Total rows: {len(df)}")
    
    # 1. Prepare IntentAgent Fine-tuning Data
    # Format: {"contents": [{"role": "user", "parts": "input"}, {"role": "model", "parts": "structured_output"}]}
    intent_data = []
    for _, row in df.iterrows():
        user_input = row['user_input']
        # Build the target response (IntentAgent output)
        try:
            full_trace = json.loads(row['antigravity_trace'])
            intent_output = full_trace.get('IntentAgent', {})
            
            intent_data.append({
                "messages": [
                    {"role": "user", "content": user_input},
                    {"role": "model", "content": json.dumps(intent_output)}
                ]
            })
        except Exception as e:
            continue

    with open(os.path.join(OUTPUT_DIR, "intent_tuning.jsonl"), "w", encoding="utf-8") as f:
        for entry in intent_data:
            f.write(json.dumps(entry) + "\n")
    
    print(f"Saved {len(intent_data)} intent tuning examples to {OUTPUT_DIR}/intent_tuning.jsonl")

    # 2. Prepare Matching Data (for local ML training)
    matching_features = [
        'provider_rating', 'provider_on_time_score', 'provider_cancellation_rate',
        'provider_hourly_rate_pkr', 'distance_km', 'provider_years_experience', 'provider_risk_score'
    ]
    target = 'matching_score'
    
    matching_df = df[matching_features + [target]].dropna()
    matching_df.to_csv(os.path.join(OUTPUT_DIR, "matching_data.csv"), index=False)
    print(f"Saved {len(matching_df)} matching rows to {OUTPUT_DIR}/matching_data.csv")

if __name__ == "__main__":
    prepare_data()
