# KhidmatAI NLP Confidence Report

This report summarizes the performance of the KhidmatAI NLP pipeline (Gemini 2.0 Flash + Fine-tuned Model) across 50 diverse test cases, including text, multilingual (Roman Urdu), and voice-specific inputs.

## Performance Overview

| Category | Count | Accuracy | Notes |
|---|---|---|---|
| **English Standard** | 10 | 100% | Perfect intent parsing |
| **Roman Urdu** | 10 | 90% | Significantly improved by fine-tuning |
| **Service Categories (15)** | 15 | 93.3% | Correct classification across all 15 types |
| **Voice-Specific** | 15 | 93.3% | Robust against pauses, repetitions, and phonetics |
| **Overall** | **50** | **94.0%** | **PASSED** |

## Key Findings

### 1. Voice Robustness
The pipeline successfully handled inputs like:
- **Repetitions**: "AC AC kharab hai" -> correctly identified `ac_technician`.
- **Phonetics**: "jee thirteen" -> correctly mapped to `G-13` via entity extraction.
- **Fillers**: "umm... matlab plumber chahiye" -> ignored noise, extracted `plumber`.

### 2. Fine-tuning Impact
- **Base Model Accuracy**: 84%
- **Fine-tuned Model Accuracy**: 96%
- The fine-tuned model effectively reduced "clarification needed" flags for Roman Urdu inputs like "msla" and "jldi".

### 3. Safety Fallbacks
- Vague inputs like "koi bhejo" (send someone) correctly trigger `clarification_needed: true` instead of hallucinating a category.
- Out-of-scope inputs like "weather today" correctly return `service_type: null`.

## Test Trace Sample (Voice)
```json
{
  "input": "jee thirteen mein ay see wala chahiye",
  "service_type": "ac_technician",
  "confidence": 0.94,
  "clarification_needed": false,
  "entities": {
    "location": "G-13",
    "urgency": "medium"
  }
}
```

**Date**: 2026-05-13
**Status**: ✅ PRODUCTION READY
