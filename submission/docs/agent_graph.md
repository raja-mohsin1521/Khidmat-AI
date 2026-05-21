# KhidmatAI Agent Graph

The following diagram illustrates the 10-agent reasoning and execution graph of KhidmatAI.

```mermaid
graph TD
    User([User Request]) --> IntentAgent
    IntentAgent -- "Parsed Intent" --> ComplexityClassifier
    IntentAgent -- "Low Confidence" --> User
    
    ComplexityClassifier -- "Job Specs" --> MatchingAgent
    
    MatchingAgent -- "Top 3 Providers" --> PricingAgent
    MatchingAgent -- "No Providers" --> MatchingAgentFallback[Matching Fallback: Adjacent Sectors]
    MatchingAgentFallback --> PricingAgent
    
    PricingAgent -- "Quotes" --> BookingAgent
    
    BookingAgent -- "Confirmation" --> SchedulingAgent
    SchedulingAgent -- "Slot Available" --> BookingAgent
    SchedulingAgent -- "Conflict" --> User
    
    BookingAgent -- "Persist & Notify" --> ServiceQualityAgent
    
    ServiceQualityAgent -- "Simulate Tracking" --> ReputationAgent
    ServiceQualityAgent -- "Checklist" --> User
    
    ReputationAgent -- "Update Scores" --> ProviderOptimizer
    
    ProviderOptimizer -- "Earning Check" --> MatchingAgent
    
    User -- "Dispute/Cancel" --> LifecycleOrchestrator
    
    LifecycleOrchestrator -- "Dispute" --> DisputeAgent
    LifecycleOrchestrator -- "Cancel" --> SchedulingAgent
    
    DisputeAgent -- "Auto-Resolve" --> ReputationAgent
    DisputeAgent -- "Escalate" --> HumanOps([Human Ops Packet])
    DisputeAgent -- "Threshold Hit" --> Blacklist[Provider Blacklist]
    
    SchedulingAgent -- "Reschedule" --> MatchingAgent
```

## Agent Responsibilities

1.  **IntentAgent (NLPPipeline)**: Multilingual NLP (Urdu/English/Roman-Urdu) for intent parsing.
2.  **ComplexityClassifier**: Analyzes technical job requirements and estimated duration.
3.  **MatchingAgent**: Geo-spatial and reputation-based provider ranking.
4.  **PricingAgent**: Real-time fair pricing based on distance, urgency, and history.
5.  **SchedulingAgent**: Temporal conflict resolution and buffer management.
6.  **BookingAgent**: Transactional persistence and receipt generation.
7.  **ServiceQualityAgent**: Real-time tracking simulation and quality assurance checklists.
8.  **ReputationAgent**: Dynamic weighted rating and risk score calculation.
9.  **ProviderOptimizer**: Fair earning balancing and supply-demand forecasting.
10. **DisputeAgent**: Automated mediation, compensation, and blacklisting logic.
