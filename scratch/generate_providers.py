import json
import uuid
import random

SERVICE_TYPES = ['ac_technician', 'plumber', 'electrician', 'tutor', 'beautician', 'mechanic']
ISLAMABAD_SECTORS = ['G-13', 'F-7', 'I-8', 'G-11', 'E-7', 'F-10', 'H-13', 'Bani Gala', 'I-10', 'G-6']

NAMES = [
    "Ahmed Ali", "Zubair Khan", "Sajid Mehmood", "Fatima Zahra", "Irfan Haider",
    "Usman Sheikh", "Bilal Ahmed", "Saira Banu", "Kamran Akmal", "Noman Ejaz",
    "Ayesha Bibi", "Hamza Javed", "Tariq Aziz", "Rashid Minhas", "Zainab Malik",
    "Faisal Qureshi", "Maria Khan", "Omer Farooq", "Sana Javed", "Asif Ali",
    "Imran Raza", "Kashif Iqbal", "Nadia Hussain", "Shahid Afridi", "Junaid Khan",
    "Babar Azam", "Rizwan Ahmed", "Shaheen Afridi", "Haris Rauf", "Shadab Khan",
    "Iftikhar Ahmed", "Naseem Shah", "Fakhar Zaman", "Imam-ul-Haq", "Azhar Ali",
    "Sarfaraz Ahmed", "Mohammad Amir", "Wahab Riaz", "Yasir Shah", "Abid Ali",
    "Saud Shakeel", "Agha Salman", "Usama Mir", "Zaman Khan", "Ihsanullah",
    "Mohammad Haris", "Saim Ayub", "Tayyab Tahir", "Faheem Ashraf", "Mohammad Nawaz"
]

def generate_providers(count=50):
    providers = []
    for i in range(count):
        service = random.choice(SERVICE_TYPES)
        sector = random.choice(ISLAMABAD_SECTORS)
        
        # Approximate lat/lng for Islamabad sectors
        lat_base = 33.6844
        lng_base = 73.0479
        lat = lat_base + random.uniform(-0.1, 0.1)
        lng = lng_base + random.uniform(-0.1, 0.1)
        
        provider = {
            "id": str(uuid.uuid4()),
            "name": NAMES[i % len(NAMES)],
            "service_type": service,
            "location": sector,
            "lat": round(lat, 4),
            "lng": round(lng, 4),
            "rating": round(random.uniform(3.5, 5.0), 1),
            "review_count": random.randint(5, 200),
            "review_recency_days": random.randint(1, 60),
            "on_time_score": round(random.uniform(0.7, 1.0), 2),
            "cancellation_rate": round(random.uniform(0.0, 0.15), 2),
            "hourly_rate_pkr": random.choice([500, 800, 1000, 1200, 1500, 2000, 2500]),
            "specializations": random.sample(["Inverter AC", "Gas Refilling", "Leakage Repair", "Wiring", "Motor Fixing", "Mathematics", "Science", "Bridal Makeup", "Engine Tuning", "Brake Service"], random.randint(1, 3)),
            "available_slots": ["09:00", "11:00", "14:00", "16:00"],
            "capacity": random.randint(1, 5),
            "risk_score": round(random.uniform(0.0, 0.3), 2),
            "years_experience": random.randint(1, 20),
            "certifications": random.sample(["Govt Certified", "Brand Authorized", "Diploma in Engineering", "Professional Excellence Award"], random.randint(0, 2)),
            "job_complexity": random.sample(['basic', 'intermediate', 'complex'], random.randint(1, 3))
        }
        providers.append(provider)
    return providers

if __name__ == "__main__":
    data = generate_providers(50)
    with open("data/providers.json", "w") as f:
        json.dump(data, f, indent=2)
    print("Generated 50 providers in data/providers.json")
