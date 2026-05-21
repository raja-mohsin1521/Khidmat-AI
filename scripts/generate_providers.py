"""
Script to generate the expanded 120-provider dataset for KhidmatAI.
Run from the project root: python scripts/generate_providers.py
"""
import json
import uuid
import random
from datetime import datetime, timedelta

AREAS = ["G-13", "G-11", "G-9", "G-6", "F-7", "F-10", "E-7", "I-8", "I-10", "H-13", "Bani Gala", "DHA", "Bahria Town"]
AREA_COORDS = {
    "G-13": (33.6844, 73.0479), "G-11": (33.6954, 72.9916), "G-9": (33.7084, 73.0488),
    "G-6": (33.7090, 73.1366), "F-7": (33.7160, 73.0750), "F-10": (33.7169, 73.0870),
    "E-7": (33.7200, 73.0190), "I-8": (33.6880, 73.0716), "I-10": (33.7257, 73.1000),
    "H-13": (33.6532, 72.9757), "Bani Gala": (33.6582, 73.1041), "DHA": (33.5900, 73.1200),
    "Bahria Town": (33.5300, 73.1850)
}

MALE_NAMES = [
    "Muhammad Ali", "Ahmed Hassan", "Usman Khan", "Bilal Shah", "Kamran Malik",
    "Faisal Iqbal", "Zubair Ahmed", "Hamza Raza", "Imran Hussain", "Tariq Mehmood",
    "Sajid Ullah", "Noman Baig", "Rashid Anwar", "Kashif Nawaz", "Asif Rehman",
    "Omer Siddiqui", "Shahid Awan", "Irfan Chaudhry", "Khalid Javed", "Waseem Akhtar",
    "Salman Haider", "Adnan Mirza", "Fahad Zafar", "Rizwan Qureshi", "Shoaib Latif",
    "Waleed Butt", "Tahir Gondal", "Junaid Bhatti", "Amir Sultan", "Naeem Dar",
    "Saad Tauqir", "Hassan Warraich", "Umair Farooq", "Zain Ul Abideen", "Fakhar Abbas",
    "Ahsan Choudry", "Aqib Nawaz", "Farhan Sohail", "Danish Nasir", "Mohsin Pasha"
]

FEMALE_NAMES = [
    "Fatima Zahra", "Ayesha Bibi", "Saira Banu", "Zainab Malik", "Maria Khan",
    "Sana Javed", "Nadia Hussain", "Amina Bashir", "Rabia Arif", "Hina Saleem",
    "Mehwish Tariq", "Shazia Rani", "Uzma Farhat", "Asma Khalid", "Bushra Niazi",
    "Fouzia Rashid", "Naila Jabbar", "Komal Shahid", "Farzana Gul", "Lubna Ahsan"
]

CERTS = ["Govt Certified", "Brand Authorized", "Diploma in Engineering", "Professional Excellence Award"]

SPECS = {
    "ac_technician": ["Gas Refilling", "Inverter AC", "Split AC", "Compressor Repair", "AC Installation", "Filter Cleaning"],
    "plumber": ["Leakage Repair", "Pipe Installation", "Water Tank Fitting", "Drainage Clearing", "Valve Replacement"],
    "electrician": ["Wiring", "Motor Fixing", "Panel Repair", "Solar Installation", "Generator Servicing"],
    "tutor": ["Mathematics", "Physics", "Chemistry", "Biology", "English", "Computer Science"],
    "beautician": ["Bridal Makeup", "Mehendi", "Hair Treatment", "Facial", "Threading"],
    "mechanic": ["Engine Tuning", "Brake Service", "Oil Change", "Tyre Rotation", "AC Recharge"],
    "general": ["Home Cleaning", "Painting", "Carpentry", "Pest Control", "Gardening"]
}

LANGS = [
    ["Urdu", "English"],
    ["Urdu", "Punjabi"],
    ["Urdu", "English", "Punjabi"],
    ["Urdu"],
    ["Urdu", "Sindhi"],
    ["Urdu", "Pashto", "English"]
]

def gen_provider(service_type, gender, high_cancel=False, stale_reviews=False):
    area = random.choice(AREAS)
    base_lat, base_lng = AREA_COORDS[area]
    name = random.choice(FEMALE_NAMES if gender == "female" else MALE_NAMES)
    
    rating = round(random.uniform(4.0, 5.0), 1)
    cancel_rate = round(random.uniform(0.26, 0.45), 2) if high_cancel else round(random.uniform(0.0, 0.18), 2)
    review_recency = random.randint(65, 120) if stale_reviews else random.randint(0, 55)
    
    specs = random.sample(SPECS.get(service_type, SPECS["general"]), k=random.randint(1, 3))
    certs = random.sample(CERTS, k=random.randint(0, 2))
    
    rate_map = {"ac_technician": 1200, "plumber": 1000, "electrician": 1500, 
                "tutor": 800, "beautician": 2000, "mechanic": 1500, "general": 900}
    base_rate = rate_map.get(service_type, 1000) + random.choice([-200, 0, 200, 300])
    
    return {
        "id": str(uuid.uuid4()),
        "name": name,
        "service_type": service_type,
        "location": area,
        "lat": round(base_lat + random.uniform(-0.05, 0.05), 4),
        "lng": round(base_lng + random.uniform(-0.05, 0.05), 4),
        "rating": rating,
        "review_count": random.randint(10, 250),
        "review_recency_days": review_recency,
        "on_time_score": round(random.uniform(0.72, 1.0), 2),
        "cancellation_rate": cancel_rate,
        "hourly_rate_pkr": base_rate,
        "specializations": specs,
        "available_slots": ["09:00", "11:00", "14:00", "16:00", "18:00"],
        "capacity": random.randint(1, 5),
        "risk_score": round(random.uniform(0.01, 0.30), 2),
        "years_experience": random.randint(2, 20),
        "certifications": certs,
        "job_complexity": random.sample(["basic", "intermediate", "complex"], k=random.randint(1, 3)),
        "distance_km": round(random.uniform(1.0, 12.0), 1),
        # NEW FIELDS for Day 3
        "languages_spoken": random.choice(LANGS),
        "gender": gender,
        "preferred_areas": random.sample(AREAS, k=random.randint(2, 4)),
        "peak_availability": random.choice(["morning", "evening", "both"]),
        "response_time_mins": random.choice([10, 15, 20, 25, 30]),
        "total_jobs_completed": random.randint(50, 500),
        "dispute_count": random.randint(0, 10),
        "last_active": (datetime.now() - timedelta(days=random.randint(0, 7))).strftime("%Y-%m-%d")
    }

def main():
    providers = []
    
    # 20 AC Technicians (male + female mix)
    for i in range(17): providers.append(gen_provider("ac_technician", "male"))
    for i in range(3):  providers.append(gen_provider("ac_technician", "female"))
    
    # 20 Plumbers (male + female mix)
    for i in range(17): providers.append(gen_provider("plumber", "male"))
    for i in range(3):  providers.append(gen_provider("plumber", "female"))
    
    # 20 Electricians
    for i in range(16): providers.append(gen_provider("electrician", "male"))
    for i in range(4):  providers.append(gen_provider("electrician", "female"))
    
    # 15 Tutors (gender balanced)
    for i in range(10): providers.append(gen_provider("tutor", "male"))
    for i in range(5):  providers.append(gen_provider("tutor", "female"))
    
    # 15 Beauticians (mostly female)
    for i in range(2):  providers.append(gen_provider("beautician", "male"))
    for i in range(13): providers.append(gen_provider("beautician", "female"))
    
    # 10 Mechanics
    for i in range(8): providers.append(gen_provider("mechanic", "male"))
    for i in range(2): providers.append(gen_provider("mechanic", "female"))
    
    # Backfill to reach 120 with general providers
    remaining = 120 - len(providers)
    for i in range(remaining):
        g = "female" if i % 4 == 0 else "male"
        providers.append(gen_provider("general", g))
    
    # === INJECT REQUIRED STRESS TEST PROFILES ===
    
    # 10 providers with high cancellation_rate > 0.25
    for i in range(10):
        p = gen_provider(random.choice(["ac_technician", "plumber", "electrician"]), "male", high_cancel=True)
        p["rating"] = round(random.uniform(4.4, 4.9), 1)  # High rated but unreliable
        providers[i] = p
    
    # 8 providers with review_recency_days > 60 but high ratings
    for i in range(10, 18):
        p = gen_provider(random.choice(["ac_technician", "electrician"]), "male", stale_reviews=True)
        p["rating"] = round(random.uniform(4.6, 5.0), 1)
        providers[i] = p
    
    # Ensure at least 15 female providers total
    female_count = sum(1 for p in providers if p["gender"] == "female")
    if female_count < 15:
        shortfall = 15 - female_count
        idx = 0
        for p in providers:
            if p["gender"] == "male" and idx < shortfall:
                p["gender"] = "female"
                p["name"] = random.choice(FEMALE_NAMES)
                idx += 1
    
    # Shuffle so stress-test cases aren't all at the top
    random.shuffle(providers)
    
    with open("data/providers.json", "w") as f:
        json.dump(providers, f, indent=2)
    
    # Summary stats
    female_count = sum(1 for p in providers if p["gender"] == "female")
    high_cancel = sum(1 for p in providers if p["cancellation_rate"] > 0.25)
    stale_high = sum(1 for p in providers if p["review_recency_days"] > 60 and p["rating"] >= 4.5)
    
    print(f"Generated {len(providers)} providers")
    print(f"  Female providers: {female_count}")
    print(f"  High cancellation (>0.25): {high_cancel}")
    print(f"  Stale but high rated (>60 days, >=4.5 stars): {stale_high}")
    service_counts = {}
    for p in providers:
        service_counts[p["service_type"]] = service_counts.get(p["service_type"], 0) + 1
    for svc, cnt in sorted(service_counts.items()):
        print(f"  {svc}: {cnt}")

if __name__ == "__main__":
    main()
