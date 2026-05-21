from firebase_admin import messaging
from backend.config.firebase_config import firestore_db

class NotificationService:

    async def send_push(self,
                         recipient_uid: str,
                         title: str,
                         body: str,
                         title_ur: str,
                         body_ur: str,
                         data: dict = None) -> bool:

        try:
            # Get FCM token from Firestore
            user_doc = firestore_db.collection('users').document(recipient_uid).get()
            if not user_doc.exists:
                user_doc = firestore_db.collection('workers').document(recipient_uid).get()

            if not user_doc.exists:
                return False

            fcm_token = user_doc.to_dict().get('fcm_token')
            lang_pref = user_doc.to_dict().get('language_preference', 'ur')

            if not fcm_token:
                return False

            message = messaging.Message(
                notification=messaging.Notification(
                    title=title_ur if lang_pref == 'ur' else title,
                    body=body_ur  if lang_pref == 'ur' else body,
                ),
                data=data or {},
                token=fcm_token,
                android=messaging.AndroidConfig(priority='high'),
                apns=messaging.APNSConfig(
                    payload=messaging.APNSPayload(
                        aps=messaging.Aps(sound='default')
                    )
                )
            )
            messaging.send(message)
            return True
        except Exception as e:
            # Handle mock test gracefully
            print(f"Push notification to {recipient_uid} skipped or failed: {e}")
            return False

    # Pre-built notification templates
    async def notify_booking_confirmed(self, booking_id: str, customer_uid: str,
                                        worker_name: str, slot_time: str):
        await self.send_push(
            recipient_uid=customer_uid,
            title=f'Booking Confirmed — {worker_name}',
            body=f'Your booking is confirmed for {slot_time}',
            title_ur=f'بکنگ تصدیق — {worker_name}',
            body_ur=f'{worker_name} {slot_time} par aayega. Tayar rahein!',
            data={'type': 'booking_confirmed', 'booking_id': booking_id}
        )

    async def notify_worker_en_route(self, booking_id: str, customer_uid: str,
                                      worker_name: str, eta_minutes: int):
        await self.send_push(
            recipient_uid=customer_uid,
            title=f'{worker_name} is on the way',
            body=f'Arriving in approximately {eta_minutes} minutes',
            title_ur=f'{worker_name} rasta mein hai',
            body_ur=f'{eta_minutes} minute mein pohonchega. Darwaza khol dein!',
            data={'type': 'worker_en_route', 'booking_id': booking_id,
                  'eta_minutes': str(eta_minutes)}
        )

    async def notify_service_completed(self, booking_id: str, customer_uid: str):
        await self.send_push(
            recipient_uid=customer_uid,
            title='Service Completed ✓',
            body='Please rate your experience and earn loyalty points',
            title_ur='سروس مکمل ✓',
            body_ur='Kaam ho gaya! Rating dein aur loyalty points kamayein.',
            data={'type': 'service_completed', 'booking_id': booking_id}
        )

    async def notify_dispute_resolved(self, booking_id: str, customer_uid: str,
                                       resolution: str, refund_amount: int):
        await self.send_push(
            recipient_uid=customer_uid,
            title='Dispute Resolved',
            body=f'Refund of PKR {refund_amount} has been processed',
            title_ur='معاملہ حل',
            body_ur=f'{refund_amount} rupay ka refund process ho gaya. 1-2 din mein aayega.',
            data={'type': 'dispute_resolved', 'booking_id': booking_id}
        )

    async def notify_loyalty_milestone(self, customer_uid: str, new_tier: str, points: int):
        await self.send_push(
            recipient_uid=customer_uid,
            title=f'You reached {new_tier.capitalize()} tier! 🎉',
            body=f'You now have {points} loyalty points',
            title_ur=f'مبارک! {new_tier.capitalize()} Member بن گئے! 🎉',
            body_ur=f'Aapke {points} loyalty points hain. Discount enjoy karein!',
            data={'type': 'loyalty_milestone', 'tier': new_tier}
        )

    async def notify_new_chat_message(self, recipient_uid: str, sender_name: str,
                                       message_preview: str, booking_id: str):
        await self.send_push(
            recipient_uid=recipient_uid,
            title=f'New message from {sender_name}',
            body=message_preview[:80],
            title_ur=f'{sender_name} ka naya message',
            body_ur=message_preview[:80],
            data={'type': 'new_message', 'booking_id': booking_id}
        )
