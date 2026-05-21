import time
from backend.config.firebase_config import firestore_db

def seed_demo_data():
    if firestore_db is None:
        print("Error: Firestore client not initialized. Skipping seeding.")
        return
    
    print("Seeding demo data to Firestore...")
    
    # 1. Five Test Users
    users = [
        {"id": "u1", "name": "Mohsin Khan", "phone": "03001234567", "address": "G-13/1, Islamabad", "role": "customer"},
        {"id": "u2", "name": "Sara Ahmed", "phone": "03112233445", "address": "F-7, Islamabad", "role": "customer"},
        {"id": "u3", "name": "Zubair Shah", "phone": "03223344556", "address": "E-11, Islamabad", "role": "customer"},
        {"id": "u4", "name": "Ayesha Ali", "phone": "03334455667", "address": "G-9, Islamabad", "role": "customer"},
        {"id": "u5", "name": "Hamza Malik", "phone": "03445566778", "address": "D-12, Islamabad", "role": "customer"},
    ]
    
    for u in users:
        firestore_db.collection('users').document(u['id']).set(u)
        print(f"  User {u['name']} seeded.")

    # 2. Three Bookings in different states
    bookings = [
        {
            "id": "KHI-DEMO-CONFIRMED",
            "user_id": "u1",
            "provider_name": "Arsalan Ahmed",
            "service_type": "ac_technician",
            "status": "confirmed",
            "quote": 1200,
            "timestamp": time.time() - 3600
        },
        {
            "id": "KHI-DEMO-ENROUTE",
            "user_id": "u2",
            "provider_name": "Zubair Pro",
            "service_type": "plumber",
            "status": "en_route",
            "quote": 850,
            "timestamp": time.time() - 7200
        },
        {
            "id": "KHI-DEMO-COMPLETED",
            "user_id": "u3",
            "provider_name": "Quick Fix Team",
            "service_type": "electrician",
            "status": "completed",
            "quote": 2000,
            "timestamp": time.time() - 86400
        }
    ]
    
    for b in bookings:
        firestore_db.collection('bookings').document(b['id']).set(b)
        print(f"  Booking {b['id']} seeded ({b['status']}).")

    print("\nDemo seeding complete!")

if __name__ == "__main__":
    seed_demo_data()
