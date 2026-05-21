import pandas as pd
import json
import os
from sklearn.model_selection import train_test_split

# Paths
EXCEL_PATH = 'KhidmatAI_Training_Dataset.xlsx'
OUTPUT_DIR = 'data/training'
TRAIN_FILE = os.path.join(OUTPUT_DIR, 'train.jsonl')
VAL_FILE = os.path.join(OUTPUT_DIR, 'validation.jsonl')

def prepare_data():
    if not os.path.exists(OUTPUT_DIR):
        os.makedirs(OUTPUT_DIR)

    print(f"Reading {EXCEL_PATH}...")
    df = pd.read_excel(EXCEL_PATH)
    
    # Filter by confidence_score
    initial_count = len(df)
    df = df[df['confidence_score'] >= 0.50]
    filtered_count = len(df)
    print(f"Filtered {initial_count - filtered_count} rows with confidence < 0.50. Remaining: {filtered_count}")

    examples = []
    for _, row in df.iterrows():
        # Construct output JSON
        output_obj = {
            "service_type": row['service_type_extracted'],
            "location": row['location_extracted'],
            "urgency": row['urgency'],
            "preferred_time": row['preferred_time'],
            "budget_sensitivity": row['budget_sensitivity'],
            "confidence_score": float(row['confidence_score']),
            "clarification_needed": bool(row['clarification_needed']),
            "clarification_question": row['clarification_question'] if pd.notna(row['clarification_question']) else None,
            "job_complexity": row['job_complexity']
        }
        
        example = {
            "input_text": str(row['user_input']),
            "output_text": json.dumps(output_obj)
        }
        examples.append(example)

    # Split data (1700 train, rest for validation if available, capped at 300)
    # The user asked for exactly 1700/300 split
    train_data, val_data = train_test_split(examples, train_size=1700, test_size=min(300, len(examples)-1700), random_state=42)

    print(f"Saving {len(train_data)} to {TRAIN_FILE}")
    with open(TRAIN_FILE, 'w', encoding='utf-8') as f:
        for item in train_data:
            f.write(json.dumps(item) + '\n')

    print(f"Saving {len(val_data)} to {VAL_FILE}")
    with open(VAL_FILE, 'w', encoding='utf-8') as f:
        for item in val_data:
            f.write(json.dumps(item) + '\n')

    print("Data preparation complete.")

if __name__ == "__main__":
    prepare_data()
