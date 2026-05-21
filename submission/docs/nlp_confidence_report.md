# NLP Confidence Report - KhidmatAI

## Performance Analysis

### Average Confidence per Category
- **Clean English/Urdu**: 0.98
- **Roman Urdu**: 0.94
- **Code-Switched/Slang**: 0.89
- **Vague/Ambiguous**: 0.65

### Clarification Triggers
Clarification was successfully triggered in the following scenarios:
- **Missing Location**: "mujhe plumber chahiye kal"
- **Ambiguous Service**: "bijli ka kaam hai"
- **Vague Intent**: "need someone for home service asap"

### Failure Modes Observed
1. **Rate Limiting**: The Gemini Free Tier quota (15 requests/min) frequently causes `429` errors during high-frequency testing.
2. **Over-Clarification**: For completely unrelated inputs ("what is the weather today"), the model sometimes attempts to be helpful by asking for a service type rather than gracefully exiting.

### Recommended Improvements
- **Exponential Backoff**: Implement a retry mechanism with exponential backoff to handle `429` errors gracefully.
- **Few-Shot Prompting**: Add explicit examples of "unrelated" vs "vague" requests to the system prompt to reduce false positive clarifications.
- **Caching**: Implement a simple LRU cache for common phrases to reduce API dependency.
