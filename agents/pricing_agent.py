import json
import random
import logging
from datetime import datetime, timedelta
from typing import Dict, Tuple

logger = logging.getLogger(__name__)

class PricingAgent:
    def __init__(self):
        pass

    def get_surge(self, current_hour: int, sector: str, is_weekend: bool = False, sector_utilization: float = 0.5) -> Tuple[float, str]:
        surges = []
        
        # 1. Peak hours: 9AM-11AM and 5PM-7PM -> 0.15
        if (9 <= current_hour <= 11) or (17 <= current_hour <= 19):
            surges.append((0.15, "Peak hours (9AM-11AM or 5PM-7PM)"))
            
        # 2. Weekend -> 0.10
        if is_weekend:
            surges.append((0.10, "Weekend surcharge"))
            
        # 3. >80% providers booked -> 0.20
        if sector_utilization > 0.80:
            surges.append((0.20, f"High demand in sector {sector} (>80% booked)"))
            
        if not surges:
            return 0.0, None
            
        # Combine: max(individual surges)
        max_surge = max(surges, key=lambda x: x[0])
        return max_surge[0], max_surge[1]

    def _haversine_distance(self, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        import math
        R = 6371.0
        dlat = math.radians(lat2 - lat1)
        dlon = math.radians(lon2 - lon1)
        a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        return R * c

    def generate_quote(
        self, 
        provider: Dict, 
        request: Dict, 
        user_prior_bookings: int = 0,
        current_hour: int = None,
        is_weekend: bool = False,
        sector_utilization: float = 0.5,
        loyalty_data: Dict = None
    ) -> Dict:
        if current_hour is None:
            current_hour = datetime.now().hour
            
        sector = request.get("location", "G-13")
        
        # Sector to Coordinates Mapping
        SECTOR_COORDS = {
            'G-13': (33.6450, 72.9733),
            'F-7': (33.7228, 73.0536),
            'I-8': (33.6702, 73.0768),
            'F-10': (33.7058, 73.0101),
            'G-11': (33.6744, 72.9961),
            'DHA': (33.5284, 73.1511),
            'Bahria': (33.5135, 73.0906),
        }
        
        # Determine user coordinates
        user_lat = request.get("user_lat")
        user_lng = request.get("user_lng")
        
        if not user_lat or not user_lng:
            # Fallback to sector coords
            coords = SECTOR_COORDS.get(sector, SECTOR_COORDS['G-13'])
            user_lat, user_lng = coords
            
        # Get provider coordinates
        p_lat = provider.get("lat", 33.6844)
        p_lng = provider.get("lng", 73.0479)
        
        # Calculate real distance
        distance_km = self._haversine_distance(user_lat, user_lng, p_lat, p_lng)
        arrival_fee = max(200, round(distance_km * 45.0)) # Min 200 PKR arrival fee
        
        # Determine base labour fee
        is_inspection = request.get("service_type") is None or request.get("service_type") == 'unknown'
        labour_fee = 200.0 if is_inspection else float(provider.get("hourly_rate_pkr", 1000.0))
        
        # Urgency
        urgency = request.get("urgency", "medium").lower()
        urgency_fee = labour_fee * (0.30 if urgency == 'high' else 0.15 if urgency == 'medium' else 0.0)
        
        # Surge
        surge_multiplier, surge_reason = self.get_surge(current_hour, sector, is_weekend, sector_utilization)
        surge_charge = labour_fee * surge_multiplier
        
        # Subtotal
        subtotal = labour_fee + arrival_fee + urgency_fee + surge_charge
        
        # Loyalty Discount
        loyalty_discount_pct = loyalty_data.get('discount_pct', 0.0) if loyalty_data else 0.0
        loyalty_discount = subtotal * loyalty_discount_pct
        
        # Total
        total = subtotal - loyalty_discount
        
        valid_until = (datetime.now() + timedelta(hours=24)).isoformat()

        return {
            'standard_quote': round(total),
            'currency': 'PKR',
            'is_inspection': is_inspection,
            'distance_km': round(distance_km, 2),
            'breakdown': {
                'arrival_fee': round(arrival_fee),
                'urgency_level': urgency,
                'urgency_fee': round(urgency_fee),
                'labour_fee': round(labour_fee) if not is_inspection else 0,
                'inspection_fee': 200 if is_inspection else 0,
                'surge_charge': round(surge_charge),
                'loyalty_discount': round(loyalty_discount),
                'total': round(total)
            },
            'fairness_note': f"Distance: {round(distance_km, 1)}km. " + (f"Applied surge due to {surge_reason}." if surge_multiplier > 0 else "Regular pricing active."),
            'valid_until': valid_until
        }

        # Add Gemini-powered AI reasoning
        quote['ai_reasoning'] = self._get_ai_reasoning(quote, provider, request)
        return quote

    def _get_ai_reasoning(self, quote: Dict, provider: Dict, request: Dict) -> Dict:
        """Use Gemini to generate a natural language pricing justification."""
        try:
            import google.generativeai as genai
            from backend.config import settings
            genai.configure(api_key=settings.GEMINI_API_KEY)
            model = genai.GenerativeModel('gemini-1.5-flash')

            breakdown = quote['breakdown']
            service = request.get('service_type', 'service')
            language = request.get('language', 'en')
            urgency = request.get('urgency', 'medium')

            prompt = f"""You are Khidmat Ai's transparent pricing engine. A customer needs {service} service.

Price breakdown:
- Arrival fee: PKR {breakdown['arrival_fee']} (calculated by distance)
- Urgency level: {breakdown['urgency_level']}
- Urgency fee: PKR {breakdown['urgency_fee']}
- Labour fee: PKR {breakdown['labour_fee']}
- Inspection fee: PKR {breakdown['inspection_fee']}
- TOTAL: PKR {breakdown['total']}

Provider: {provider.get('name','Unknown')}, Rating: {provider.get('rating',4.5)}/5, Experience: {provider.get('years_experience',5)} years

Return a JSON object with these fields:
{{
  "summary_en": "1-2 sentence plain English explanation of the price using the breakdown above",
  "summary_ur": "1-2 sentence Urdu explanation (Roman Urdu is fine)",
  "confidence": "high/medium/low",
  "min_estimate": integer (10% below total),
  "max_estimate": integer (20% above total),
  "cost_saving_tip_en": "One specific tip to reduce cost",
  "cost_saving_tip_ur": "Same tip in Urdu/Roman Urdu",
  "value_score": "excellent/good/fair",
  "antigravity_reasoning": "Brief explanation of why this provider was chosen as best value"
}}"""

            response = model.generate_content(prompt, request_options={'timeout': 10.0})
            content = response.text.strip()
            if content.startswith("```json"):
                content = content.replace("```json", "", 1).rsplit("```", 1)[0].strip()
            elif content.startswith("```"):
                content = content.replace("```", "", 1).rsplit("```", 1)[0].strip()
            return json.loads(content)

        except Exception as e:
            logger.warning(f"Gemini pricing reasoning failed: {e}")
            total = quote['standard_quote']
            return {
                "summary_en": f"Price of PKR {total} includes provider rate, travel distance, and urgency factors.",
                "summary_ur": f"PKR {total} ki qeemat mein provider rate, safar, aur zaroorat shamil hain.",
                "confidence": "high",
                "min_estimate": round(total * 0.9),
                "max_estimate": round(total * 1.2),
                "cost_saving_tip_en": "Book during off-peak hours (12pm–4pm) for lower rates.",
                "cost_saving_tip_ur": "Off-peak time (12 se 4 baje) mein book karein sasti rate ke liye.",
                "value_score": "good",
                "antigravity_reasoning": "Selected based on composite score: rating, distance, on-time rate, and price efficiency."
            }
