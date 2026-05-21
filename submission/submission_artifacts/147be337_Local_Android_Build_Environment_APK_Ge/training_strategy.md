# Data Training Strategy

To effectively "train" the KhidmatAI model using your 2,000-row dataset, I am implementing a two-pronged approach:

## 1. Gemini Fine-Tuning (Intent Extraction)
We will use the `user_input` and `antigravity_trace` columns to fine-tune a Gemini 1.5 Flash model. This will significantly improve the accuracy of:
- **Multilingual Parsing**: Handling complex Urdu/Roman Urdu/English mixes.
- **Slang & Misspellings**: Learning from the "noisy" inputs in the dataset.
- **Confidence Calibration**: Better predicting when `clarification_needed` should be true.

**Format Mapping:**
- **Input**: `user_input`
- **Output**: The `IntentAgent` portion of the `antigravity_trace` JSON.

## 2. Scikit-Learn Matching Engine (Ranking)
While an LLM can rank providers, a dedicated regression model is faster and more precise for 50+ providers. I will train a **Random Forest Regressor** to predict the `matching_score`.

**Features extracted from dataset:**
- `distance_km`
- `provider_rating`
- `provider_on_time_score`
- `provider_cancellation_rate`
- `provider_years_experience`
- `provider_risk_score`

## 3. Behavioral Cloning (Reasoning)
The `reasoning` fields in the `antigravity_trace` will be used as a **Knowledge Base** for the agents. This ensures that the "Antigravity Trace Viewer" in the dashboard reflects the high-quality logic found in the training data.

---

I need to execute a data preparation script to convert the Excel file into these formats. May I proceed?
