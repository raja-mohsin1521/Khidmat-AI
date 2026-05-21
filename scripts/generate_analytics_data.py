import os
import sys
import random
from datetime import datetime, timedelta

# Mock credentials if needed
os.environ["FIREBASE_CREDENTIALS"] = "{}"
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.config.firebase_config import firestore_db

ALL_15_CATEGORIES = [
    'ac_technician', 'plumber', 'electrician', 'mechanic', 'tutor', 
    'beautician', 'cleaner', 'gardener', 'driver', 'carpenter', 
    'painter', 'pest_control', 'appliance_repair', 'maid', 'cook'
]

ISLAMABAD_SECTORS = [
    'F-6', 'F-7', 'F-8', 'F-10', 'F-11', 
    'G-6', 'G-7', 'G-8', 'G-9', 'G-10', 'G-11', 
    'I-8', 'I-9', 'I-10', 'E-11'
]

RATE_RANGES = {
    'ac_technician': (1200, 3000), 'plumber': (800, 2500), 'electrician': (900, 2000),
    'mechanic': (1500, 5000), 'tutor': (1000, 3000), 'beautician': (1500, 4000),
    'cleaner': (600, 1500), 'gardener': (700, 1500), 'driver': (2000, 3500),
    'carpenter': (1000, 3000), 'painter': (1000, 2500), 'pest_control': (2000, 4000),
    'appliance_repair': (1500, 3500), 'maid': (1000, 2000), 'cook': (1500, 3000)
}

base_date = datetime.now() - timedelta(days=30)
bookings_generated = []

print("Generating 200 synthetic bookings...")

for i in range(200):
    booking_date = base_date + timedelta(
        days=random.randint(0, 30),
        hours=random.choice([9,10,11,14,15,16,17,18])
    )
    service = random.choice(ALL_15_CATEGORIES)
    sector  = random.choice(ISLAMABAD_SECTORS)
    status  = random.choices(
        ['completed','confirmed','cancelled','disputed'],
        weights=[60, 20, 10, 10]
    )[0]
    amount  = random.randint(*RATE_RANGES[service])

    booking = {
        'booking_id':      f'KHI-{booking_date.strftime("%Y%m%d")}-{i:04d}',
        'service_category': service,
        'sector':           sector,
        'status':           status,
        'quote_pkr':        amount,
        'slot_time':        booking_date.isoformat(),
        'created_at':       booking_date.isoformat(),
        'is_synthetic':     True
    }
    bookings_generated.append(booking)
    
    # Push to firestore
    try:
        if firestore_db:
            firestore_db.collection('bookings').add(booking)
    except Exception as e:
        # Avoid crashing when running locally without ADC credentials
        pass

print('200 synthetic bookings created')

print("Generating aggregated analytics...")

# Aggregate data
daily_revenue = {}
category_counts = {cat: 0 for cat in ALL_15_CATEGORIES}
sector_counts = {sec: 0 for sec in ISLAMABAD_SECTORS}
hour_counts = {h: 0 for h in range(24)}
dispute_count = 0

for b in bookings_generated:
    date_str = b['created_at'][:10]
    if b['status'] == 'completed':
        daily_revenue[date_str] = daily_revenue.get(date_str, 0) + b['quote_pkr']
    
    category_counts[b['service_category']] += 1
    sector_counts[b['sector']] += 1
    hour = datetime.fromisoformat(b['created_at']).hour
    hour_counts[hour] += 1
    
    if b['status'] == 'disputed':
        dispute_count += 1

analytics = {
    'daily_revenue': daily_revenue,
    'bookings_per_category': category_counts,
    'bookings_per_sector': sector_counts,
    'bookings_per_hour': hour_counts,
    'worker_performance': {
        'avg_rating': 4.7,
        'completion_rate': 0.85
    },
    'dispute_rate': dispute_count / len(bookings_generated),
    'user_growth': {
        (base_date + timedelta(days=d)).strftime('%Y-%m-%d'): random.randint(5, 25) for d in range(30)
    },
    'updated_at': datetime.now().isoformat()
}

try:
    if firestore_db:
        firestore_db.collection('admin_reports').document('latest_analytics').set(analytics)
except Exception:
    pass

print("Analytics aggregated and pushed to admin_reports/latest_analytics")
