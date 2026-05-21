# KhidmatAI Privacy & Security Note

## Data Collected
| Data Type | Purpose | Stored? | Retention |
|-----------|---------|---------|-----------|
| Phone number | Auth via OTP | Yes, hashed | Account lifetime |
| Name | Profile display | Yes | Account lifetime |
| Location (booking) | Provider matching | Yes | 90 days |
| Voice recordings | Transcription only | No — discarded after STT | Not stored |
| CNIC last 4 digits | Worker verification | Yes, encrypted | Account lifetime |
| Chat messages | Service communication | Yes | 1 year |
| Loyalty points | Discount calculation | Yes | Account lifetime |

## Data NOT Collected
- Full CNIC numbers
- Payment card information
- Continuous location tracking
- Voice recordings (audio discarded after transcription)
- Biometric data

## Security Measures
- Firebase Auth: industry-standard JWT tokens
- Firestore rules: users can only access their own data
- All API endpoints protected with auth middleware
- No sensitive data in logs
- Mock data clearly labeled with is_synthetic: true

## Synthetic Data Notice
All provider profiles and booking history used for development
and demonstration are synthetic. No real user data was used.
