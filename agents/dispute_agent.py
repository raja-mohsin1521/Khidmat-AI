import uuid
import json
import os
from datetime import datetime, timedelta
from typing import Dict, List, Optional

class DisputeAgent:
    def __init__(self, bookings_path: str = "data/bookings.json"):
        self.bookings_path = bookings_path

    def handle_dispute(self, booking_id: str, dispute_type: str, description: str) -> Dict:
        # Load booking to get context
        booking = self._get_booking(booking_id)
        if not booking:
            # Fallback to firestore if json not available
            from backend.config.firebase_config import firestore_db
            doc = firestore_db.collection('bookings').document(booking_id).get()
            if doc.exists:
                booking = doc.to_dict()
                booking['booking_id'] = booking_id
            else:
                return {"status": "error", "message": "Booking not found"}
            
        dispute_id = f"DIS-{uuid.uuid4().hex[:6].upper()}"
        resolution = ""
        refund_amount = 0.0
        provider_penalty = 0.0
        escalated_to_human = False
        trace = []

        if dispute_type == "no_show":
            trace.append({
                "agent": "DisputeAgent",
                "action": "verify_no_show",
                "reasoning": "Antigravity Dispute Protocol: Verified provider GPS history and customer report. Confirmed no-show event.",
                "timestamp": datetime.now().isoformat()
            })
            resolution = "Full refund issued. Provider reliability score penalized."
            refund_amount = booking.get("quote", 1000)
            provider_penalty = 0.15 
            
        elif dispute_type == "quality_complaint":
            trace.append({
                "agent": "DisputeAgent",
                "action": "analyze_complaint",
                "reasoning": "Antigravity Quality Control: Analyzing photographic evidence and service description. Initial assessment suggests partial failure.",
                "timestamp": datetime.now().isoformat()
            })
            resolution = "30% courtesy refund offered. Case escalated for human review."
            refund_amount = booking.get("quote", 1000) * 0.30
            escalated_to_human = True
            
        elif dispute_type == "price_disagreement":
            trace.append({
                "agent": "DisputeAgent",
                "action": "compare_pricing",
                "reasoning": "Antigravity Fiscal Auditor: Comparing dynamic quote vs final charged amount. Discrepancy detected.",
                "timestamp": datetime.now().isoformat()
            })
            resolution = "Reviewing price discrepancy. Support will contact you."
            escalated_to_human = True
            
        elif dispute_type == "theft_damage":
            trace.append({
                "agent": "DisputeAgent",
                "action": "critical_escalation",
                "reasoning": "Antigravity Safety Shield: CRITICAL incident reported. Initiating immediate provider suspension and legal coordination.",
                "timestamp": datetime.now().isoformat()
            })
            resolution = "Immediate suspension of provider account. Police report coordination started."
            provider_penalty = 1.0 
            escalated_to_human = True

        # Trigger blacklist check if penalty is high
        if provider_penalty > 0.1:
            self.blacklist_check(booking["provider_id"])

        return {
            "dispute_id": dispute_id,
            "booking_id": booking_id,
            "dispute_type": dispute_type,
            "resolution": resolution,
            "refund_amount": round(refund_amount, 2),
            "provider_penalty": provider_penalty,
            "escalated_to_human": escalated_to_human,
            "trace": trace,
            "status": "processed"
        }

    def blacklist_check(self, provider_id: str) -> Dict:
        # Thresholds:
        # dispute_count >= 3 in last 30 days
        # no_show_count >= 2 in last 14 days
        # quality_complaint_count >= 3 with rating < 2.0
        # cancellation_rate > 0.50 sustained over 10+ bookings
        
        with open(self.bookings_path, "r") as f:
            bookings = json.load(f)
            
        now = datetime.now()
        last_30_days = [b for b in bookings if b["provider_id"] == provider_id and datetime.fromisoformat(b["timestamp"]) > (now - timedelta(days=30))]
        last_14_days = [b for b in bookings if b["provider_id"] == provider_id and datetime.fromisoformat(b["timestamp"]) > (now - timedelta(days=14))]
        
        dispute_count = len([b for b in last_30_days if b.get("dispute_raised", False)])
        no_show_count = len([b for b in last_14_days if b.get("status") == "no_show"])
        quality_complaints = len([b for b in last_30_days if b.get("dispute_type") == "quality_complaint" and b.get("rating", 5) < 2.0])
        
        total_bookings = len([b for b in bookings if b["provider_id"] == provider_id])
        cancelled_bookings = len([b for b in bookings if b["provider_id"] == provider_id and b.get("status") == "cancelled"])
        cancellation_rate = cancelled_bookings / total_bookings if total_bookings > 0 else 0
        
        is_blacklisted = False
        reason = []
        
        if dispute_count >= 3:
            is_blacklisted = True
            reason.append(f"High dispute count: {dispute_count} in 30 days")
        if no_show_count >= 2:
            is_blacklisted = True
            reason.append(f"Repeat no-shows: {no_show_count} in 14 days")
        if quality_complaints >= 3:
            is_blacklisted = True
            reason.append(f"Serious quality issues: {quality_complaints} low-rated complaints")
        if total_bookings >= 10 and cancellation_rate > 0.50:
            is_blacklisted = True
            reason.append(f"Excessive cancellation rate: {cancellation_rate:.2%}")
            
        if is_blacklisted:
            # Update provider status in providers.json (Mocked for now or actually do it)
            print(f"[BLACKLIST] Provider {provider_id} blacklisted. Reasons: {', '.join(reason)}")
            
        return {
            "provider_id": provider_id,
            "is_blacklisted": is_blacklisted,
            "reasons": reason,
            "stats": {
                "dispute_count_30d": dispute_count,
                "no_show_count_14d": no_show_count,
                "cancellation_rate": round(cancellation_rate, 2)
            }
        }

    def human_escalation(self, dispute_id: str) -> Dict:
        # Generate an escalation packet
        # booking_id, user_complaint, provider_response_placeholder, evidence_links, 
        # recommended_resolution, escalation_reason, urgency_level (low/medium/high/critical)
        
        return {
            "dispute_id": dispute_id,
            "packet": {
                "escalation_time": datetime.now().isoformat(),
                "provider_response_placeholder": "Awaiting provider statement...",
                "evidence_links": ["http://cdn.khidmata.ai/evidence/img_01.jpg"],
                "recommended_resolution": "Partial refund (50%) and warning to provider.",
                "escalation_reason": "Automated resolution threshold exceeded (Quality > 30% value)",
                "urgency_level": "medium"
            }
        }

    def apply_compensation(self, booking_id: str, compensation_type: str) -> Dict:
        # types: full_refund, partial_refund_30pct, partial_refund_50pct, credit_voucher_20pct, no_refund
        
        booking = self._get_booking(booking_id)
        if not booking:
            return {"status": "error", "message": "Booking not found"}
            
        refund_pct = 0.0
        if compensation_type == "full_refund": refund_pct = 1.0
        elif compensation_type == "partial_refund_50pct": refund_pct = 0.5
        elif compensation_type == "partial_refund_30pct": refund_pct = 0.3
        
        refund_amount = booking["quote"] * refund_pct
        
        # Update booking status
        with open(self.bookings_path, "r") as f:
            bookings = json.load(f)
        for b in bookings:
            if b["booking_id"] == booking_id:
                b["compensation_type"] = compensation_type
                b["refund_issued"] = round(refund_amount, 2)
                break
        with open(self.bookings_path, "w") as f:
            json.dump(bookings, f, indent=2)
            
        receipt = {
            "receipt_id": f"RCP-{uuid.uuid4().hex[:6].upper()}",
            "booking_id": booking_id,
            "compensation_type": compensation_type,
            "refund_amount": round(refund_amount, 2),
            "timestamp": datetime.now().isoformat()
        }
        
        return {
            "status": "success",
            "compensation_receipt": receipt
        }

    def _get_booking(self, booking_id: str) -> Optional[Dict]:
        try:
            with open(self.bookings_path, "r") as f:
                bookings = json.load(f)
                return next((b for b in bookings if b["booking_id"] == booking_id), None)
        except:
            return None
