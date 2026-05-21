# KhidmatAI Conversation Trees Summary

KhidmatAI supports 15 specialized service categories, each with a custom diagnostic conversation flow to ensure accurate pricing and provider matching.

| Category | Questions | Key Impacts | Primary Goal |
|---|---|---|---|
| **AC Technician** | 5 | Complexity, Price, Duration | Identify fault (cooling vs service) |
| **Plumber** | 5 | Urgency, Price, Complexity | Location of leak & severity |
| **Electrician** | 5 | Urgency, Price, Complexity | Load estimation & wiring type |
| **Mechanic** | 5 | Price, Complexity | Vehicle type & diagnostic |
| **Tutor** | 5 | Price | Subject, Grade, Frequency |
| **Beautician** | 4 | Price, Duration | Service type (Bridal vs Hair) |
| **Carpenter** | 4 | Complexity, Price | Material & Scale |
| **Painter** | 4 | Price, Duration | Area (sqft) & Quality |
| **Appliance Repair** | 4 | Price, Complexity | Brand & Problem type |
| **Security Guard** | 4 | Price | Duration & Guard count |
| **Gardener** | 4 | Price, Complexity | Garden size & frequency |
| **Driver** | 4 | Price | Route & Duration |
| **Nurse/Caretaker** | 5 | Price, Complexity | Patient type & skills |
| **Mason/Mistri** | 4 | Price, Duration | Material & Area |
| **Cleaner** | 4 | Price, Duration | Space type & Deep clean flag |

## Global Constraints
- **Max Steps**: 5 (to keep time-to-booking under 30s)
- **Language**: Full bilingual support (Urdu/English) for every turn.
- **Feedback**: Real-time price push to mobile dashboard via RTDB on every answer.
