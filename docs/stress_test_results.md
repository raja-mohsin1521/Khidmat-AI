# KhidmatAI Stress Test Results

| Scenario | Input | Expected Behavior | Actual Behavior | Pass/Fail |
|----------|-------|-------------------|-----------------|-----------|
| 3: NLP Ambiguity | What is the weather? | Clarification or Low Confidence | clarification_needed | PASS |
| 3: NLP Ambiguity | need help | Clarification or Low Confidence | clarification_needed | PASS |
| 3: NLP Ambiguity | my thing is broken | Clarification or Low Confidence | clarification_needed | PASS |
| 4: Recency vs Rating | High Rating (Risky) vs Med Rating (Reliable) | Fresh Pro (Reliable) ranked #1 | Top: Fresh Pro | PASS |
| 5: Trust Chain | Quality Dispute for Top Provider | Provider deprioritized in next match | Provider rank dropped: True | PASS |
