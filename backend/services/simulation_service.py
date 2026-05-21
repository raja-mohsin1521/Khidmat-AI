import asyncio
import time
import logging
import random
from backend.config.firebase_config import db

logger = logging.getLogger(__name__)

async def simulate_worker_movement(booking_id: str, start_lat: float, start_lng: float, dest_lat: float, dest_lng: float):
    """
    Simulates a worker moving toward a customer location.
    Updates Firebase RTDB every 8 seconds.
    """
    logger.info(f"Starting worker simulation for booking {booking_id}")
    
    current_lat = start_lat
    current_lng = start_lng
    
    # Simple linear interpolation for demo
    steps = 10
    lat_step = (dest_lat - start_lat) / steps
    lng_step = (dest_lng - start_lng) / steps
    
    for i in range(1, steps + 1):
        await asyncio.sleep(8)
        
        current_lat += lat_step + (random.uniform(-0.0001, 0.0001))
        current_lng += lng_step + (random.uniform(-0.0001, 0.0001))
        
        eta = (steps - i) * 2 # 2 minutes per step
        
        try:
            db.reference(f'/booking_status/{booking_id}').update({
                'status': 'en_route',
                'worker_lat': current_lat,
                'worker_lng': current_lng,
                'eta_minutes': eta,
                'updated_at': time.time()
            })
            logger.info(f"Booking {booking_id} update: ETA {eta}m")
        except Exception as e:
            logger.error(f"RTDB Simulation update failed: {e}")
            break
            
    # Final step: Completed
    db.reference(f'/booking_status/{booking_id}').update({
        'status': 'completed',
        'updated_at': time.time()
    })
    logger.info(f"Simulation for {booking_id} finished (Status: Completed)")

def start_simulation(booking_id: str, dest_lat: float, dest_lng: float):
    # Start slightly offset from Islamabad center
    start_lat = dest_lat - 0.02
    start_lng = dest_lng - 0.02
    
    # Run in background without blocking
    asyncio.create_task(simulate_worker_movement(booking_id, start_lat, start_lng, dest_lat, dest_lng))
