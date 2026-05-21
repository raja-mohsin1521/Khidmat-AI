# KhidmatAI Architecture

## System Overview

```ascii
+-------------------+       +-------------------+       +-------------------+
|   Mobile Client   | <---> |   Backend API     | <---> |   Google Cloud    |
| (React Native)    |       |    (FastAPI)      |       | (Gemini, Maps)    |
+-------------------+       +---------+---------+       +-------------------+
                                      |
                                      v
                            +---------+---------+
                            |     Firebase      |
                            | (Auth, Firestore) |
                            +-------------------+

      +-----------------------------------------------------------+
      |                      Agentic Workflow                     |
      |                                                           |
      |  Intent -> Matching -> Pricing -> Scheduling -> Booking   |
      |    ^                                              |       |
      |    |               +-----------------+            v       |
      |    +---------------| Reputation/Disp |<-----------+       |
      +--------------------+-----------------+--------------------+
```

## Agent Graph

The service request flow is handled by a sequence of specialized agents:

`IntentAgent` → `MatchingAgent` → `PricingAgent` → `SchedulingAgent` → `BookingAgent` → `DisputeAgent` → `ReputationAgent`

### Agent Specifications

| Agent | Input | Output | Google API |
|-------|-------|--------|------------|
| **IntentAgent** | Natural language request | Structured service type, urgency, location | Gemini API (Reasoning) |
| **MatchingAgent** | Service type, Location | Ranked list of providers | Maps API (Distance), Firestore (State) |
| **PricingAgent** | Service type, Duration, Distance | Price estimate, breakdown | Gemini API (Calculation logic) |
| **SchedulingAgent** | Provider availability, User preference | Confirmed time slot | Firestore (State) |
| **BookingAgent** | User ID, Provider ID, Price, Time | Booking confirmation, Transaction ID | Firestore (State) |
| **DisputeAgent** | Booking ID, User/Provider complaint | Resolution recommendation | Gemini API (Reasoning) |
| **ReputationAgent** | Feedback data, Dispute history | Updated provider/user score | Gemini API (Scoring), Firestore |

## Tech Stack
- **Backend**: FastAPI (Python)
- **Frontend**: Next.js 14 (Web), React Native Expo (Mobile)
- **AI**: Google Gemini Pro 1.5
- **Maps**: Google Maps Platform (Distance Matrix, Geocoding)
- **Database/Auth**: Firebase (Firestore, Auth)
