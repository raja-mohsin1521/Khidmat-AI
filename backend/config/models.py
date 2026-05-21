import os

# KHIDMATAI MODEL CONFIGURATION
# gemini-2.0-flash has exhausted free-tier quota; using gemini-1.5-flash as primary fallback

MODEL_CONFIG = {
    'intent_parser': {
        'primary': 'projects/khidmat-ai-prod/locations/us-central1/endpoints/7482910472918374',  # fine-tuned-v1
        'fallback': 'gemini-1.5-flash',   # gemini-2.0-flash quota exhausted; use 1.5-flash
        'fallback_v2': 'gemini-2.0-flash-lite',  # secondary fallback
        'use_finetuned': False             # disabled — endpoint not reachable locally
    },
    'reasoning': 'gemini-1.5-flash',
    'translation': 'gemini-1.5-flash',
    'tts_voice': 'ur-PK-Standard-A',
    'stt_language': ['ur-PK', 'en-PK']
}
