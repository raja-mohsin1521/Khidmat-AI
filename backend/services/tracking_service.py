import asyncio, math, time
from firebase_admin import db
from backend.config.firebase_config import firestore_db

class TrackingService:

    async def start_simulation(self, booking_id: str,
                                worker_start: tuple,
                                customer_location: tuple):
        '''
        Simulates worker moving from start to customer.
        Updates RTDB every 8 seconds.
        Decreases distance, updates ETA.
        Stops when distance < 0.1km (arrived).
        '''
        start_lat, start_lng = worker_start
        dest_lat,  dest_lng  = customer_location
        steps = 12  # ~96 seconds of movement

        for step in range(steps):
            progress = step / steps
            current_lat = start_lat + (dest_lat - start_lat) * progress
            current_lng = start_lng + (dest_lng - start_lng) * progress
            distance    = self._haversine(current_lat, current_lng, dest_lat, dest_lng)
            eta         = max(0, round(distance / 0.4))  # 24 km/h average speed

            ref = db.reference(f'/tracking/{booking_id}')
            ref.update({
                'current_lat':           round(current_lat, 6),
                'current_lng':           round(current_lng, 6),
                'eta_minutes':           eta,
                'distance_remaining_km': round(distance, 2),
                'last_updated':          int(time.time()),
                'status': 'arrived' if distance < 0.1 else 'en_route'
            })

            if distance < 0.1:
                await self._update_booking_status(booking_id, 'arrived')
                break

            await asyncio.sleep(8)

    def _haversine(self, lat1, lng1, lat2, lng2) -> float:
        R = 6371
        dlat = math.radians(lat2 - lat1)
        dlng = math.radians(lng2 - lng1)
        a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * \
            math.cos(math.radians(lat2)) * math.sin(dlng/2)**2
        return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))

    async def _update_booking_status(self, booking_id: str, status: str):
        # Update both RTDB and Firestore
        db.reference(f'/booking_status/{booking_id}').set({'status': status, 'updated_at': int(time.time())})
        
        # FireStore might not have this booking yet during tests if it's purely mock
        try:
            firestore_db.collection('bookings').document(booking_id).update({'status': status})
        except Exception as e:
            # During test or missing doc, set it instead or ignore
            print(f"Warning: could not update Firestore booking {booking_id}: {e}")
            pass
