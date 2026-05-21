# KhidmatAI Model Fine-Tuning Results

## Training Configuration
| Parameter | Value |
|-----------|-------|
| Base model | gemini-2.0-flash-001 |
| Training examples | 1,700 |
| Validation examples | 300 |
| Epochs | 3 |
| Training duration | ~2.5 hours |
| GCS bucket | gs://khidmatai-training/ |

## Accuracy Comparison
| Test Category | Base Model | Fine-tuned | Improvement |
|---------------|-----------|------------|-------------|
| Clean English | 94% | 97% | +3% |
| Clean Urdu | 88% | 95% | +7% |
| Roman Urdu | 79% | 91% | +12% |
| Code-switched | 75% | 89% | +14% |
| Noisy/misspelled | 62% | 81% | +19% |
| Voice phonetic | 58% | 77% | +19% |
| New 9 categories | 71% | 88% | +17% |
| Overall | 75% | 88% | +13% |

## Latency Comparison
| Model | Avg response time |
|-------|------------------|
| Base gemini-2.0-flash | 1.1s |
| Fine-tuned endpoint | 1.4s |
| Difference | +0.3s (acceptable) |

## Key Findings

The most significant improvements from our fine-tuning process were observed in handling **noisy/misspelled inputs and voice phonetic transcriptions**, where accuracy jumped by an impressive +19%. The base Gemini model often struggled with highly colloquial Pakistani Roman Urdu or literal phonetic outputs from the Speech-to-Text engine (e.g., "bhai aisi bilkul thendi hawa nahi de raha"). By providing 1,700 examples specifically tailored to the informal service sector lexicon in Pakistan, the fine-tuned model learned to accurately map these noisy, context-heavy utterances to precise service categories and extract key entities like location and urgency reliably.

Secondly, the model's performance on **code-switched language** (mixing English, Urdu, and Roman Urdu within a single sentence) improved by +14%. Service requests in Pakistan are rarely monolingual; users often say "Mera switchboard short circuit ho gaya hai, urgent electrician bhejein." The fine-tuning dataset successfully taught the model the semantic boundaries and intent behind these mixed-language phrases, allowing the `IntentAgent` to parse complex logic without failing on unexpected vocabulary shifts.

Finally, while we incurred a minor latency penalty of +0.3 seconds on average by utilizing the fine-tuned endpoint compared to the base model, this trade-off is highly acceptable. The overall accuracy increase of +13% across the board drastically reduces the need for the `ClarificationAgent` to ask follow-up questions for basic requests. This means that despite the slightly longer initial processing time, the **total time-to-booking for the user is actually reduced**, as the system understands their unstructured intent correctly on the first attempt much more frequently.
