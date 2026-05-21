from backend.config.firebase_config import firestore_db

class LoyaltyAgent:

    TIERS = {
        'bronze': {'min': 0,    'max': 499,  'discount_pct': 0.00, 'color': '#CD7F32'},
        'silver': {'min': 500,  'max': 1999, 'discount_pct': 0.05, 'color': '#C0C0C0'},
        'gold':   {'min': 2000, 'max': 99999,'discount_pct': 0.10, 'color': '#FFD700'},
    }

    async def add_points(self, customer_uid: str, booking_amount_pkr: int) -> dict:
        '''1 PKR spent = 1 loyalty point'''
        points_earned = booking_amount_pkr
        user_ref = firestore_db.collection('users').document(customer_uid)
        
        try:
            doc = user_ref.get()
            user = doc.to_dict() if doc.exists else {}
        except Exception as e:
            user = {}

        old_points = user.get('loyalty_points', 0)
        old_tier   = user.get('loyalty_tier', 'bronze')
        new_points = old_points + points_earned
        new_tier   = self._calculate_tier(new_points)

        try:
            user_ref.update({
                'loyalty_points': new_points,
                'loyalty_tier':   new_tier
            })
        except Exception:
            # Maybe the doc doesn't exist, use set instead
            user_ref.set({
                'loyalty_points': new_points,
                'loyalty_tier':   new_tier
            }, merge=True)

        tier_upgraded = new_tier != old_tier
        if tier_upgraded:
            from backend.services.notification_service import NotificationService
            ns = NotificationService()
            import asyncio
            asyncio.create_task(ns.notify_loyalty_milestone(customer_uid, new_tier, new_points))

        return {
            'points_earned':  points_earned,
            'total_points':   new_points,
            'old_tier':       old_tier,
            'new_tier':       new_tier,
            'tier_upgraded':  tier_upgraded,
            'tier_message_ur': self._tier_message_ur(new_tier, tier_upgraded),
            'next_tier_points_needed': self._points_to_next_tier(new_points)
        }

    async def get_discount(self, customer_uid: str) -> dict:
        '''Called by PricingAgent at checkout'''
        user = {}
        try:
            doc = firestore_db.collection('users').document(customer_uid).get()
            if doc.exists:
                user = doc.to_dict()
        except Exception:
            pass

        tier = user.get('loyalty_tier', 'bronze')
        points = user.get('loyalty_points', 0)
        discount_pct = self.TIERS.get(tier, self.TIERS['bronze'])['discount_pct']
        color = self.TIERS.get(tier, self.TIERS['bronze'])['color']

        return {
            'tier':            tier,
            'points':          points,
            'discount_pct':    discount_pct,
            'discount_label':  f'{int(discount_pct*100)}% loyalty discount ({tier.capitalize()} member)',
            'color':           color
        }

    def _calculate_tier(self, points: int) -> str:
        for tier, config in self.TIERS.items():
            if config['min'] <= points <= config['max']:
                return tier
        return 'gold'

    def _tier_message_ur(self, tier: str, upgraded: bool) -> str:
        messages = {
            'bronze': 'Bronze member — 500 points par Silver ban jayein!',
            'silver': 'Silver member — 5% discount aapka haq hai!',
            'gold':   'Gold member — 10% discount har booking par!'
        }
        if upgraded:
            return f'Mubarak! Aap {tier.capitalize()} member ban gaye! 🎉'
        return messages.get(tier, messages['bronze'])

    def _points_to_next_tier(self, points: int) -> int:
        if points < 500:  return 500 - points
        if points < 2000: return 2000 - points
        return 0  # already gold
