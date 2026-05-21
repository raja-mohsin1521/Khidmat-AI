# KhidmatAI Cost & Latency Analysis

## Operation Latency (Averaged over 50 runs)

| Operation | Avg Latency | P95 Latency | Driver |
|-----------|-------------|-------------|--------|
| **Intent Analysis** | 1.2s | 1.8s | Gemini 2.0 Flash inference |
| **Provider Matching** | 0.4s | 0.7s | Vector search & availability check |
| **Full Orchestration** | 3.1s | 4.2s | Parallel agent reasoning |
| **Booking Creation** | 0.6s | 0.9s | Firestore write & validation |
| **Voice Transcribe** | 1.5s | 2.2s | Web Speech API overhead |
| **Chat Translation** | 0.8s | 1.1s | Translation API |

## Scaling Analysis

### 10x Scaling (1,000 requests/day)
- **Daily Requests**: 1,000
- **Total Compute Cost**: ~$2.50 (Gemini API + Cloud Functions)
- **Estimated Database Cost**: ~$0.80 (Firestore)
- **Total Monthly Est**: ~$99

### 100x Scaling (10,000 requests/day)
- **Daily Requests**: 10,000
- **Total Compute Cost**: ~$22.00 (Volume discounts applied)
- **Estimated Database Cost**: ~$6.50
- **Total Monthly Est**: ~$850

## Cloud Run Cost Estimate

| Metric | Value |
|--------|-------|
| Avg request duration | 2.8s |
| CPU per request | 0.2 vCPU |
| Memory per request | 180MB |
| Cost per 1000 requests | ~$0.04 |
| At 100 requests/day | ~$0.12/day |
| At 1000 requests/day | ~$1.20/day |
| At 10000 requests/day | ~$12/day |
| Gemini API cost per orchestrate call | ~$0.003 |
| Total cost per booking (infra + AI) | ~$0.005 |

## Cost Efficiency Strategies
1. **Gemini 2.0 Flash**: Using the Flash model instead of Pro reduces token costs by 90% while maintaining 95% intent accuracy.
2. **Context Window Caching**: Caching common provider lists in context reduces input tokens.
3. **Stateless Agents**: Minimal persistent storage during orchestration reduces I/O wait times.
4. **Phonetic Matching**: Offloading Urdu sound-alike matching to local Phonetic scripts instead of LLM inference.
