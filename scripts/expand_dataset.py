import json
import random
import os

def expand_providers():
    with open('data/providers.json', 'r', encoding='utf-8') as f:
        providers = json.load(f)

    new_categories = {
      'carpenter': {
        'specializations': ['furniture repair','custom furniture','door fitting','window frames','kitchen cabinets'],
        'certifications': ['TEVITA Carpentry','Master Craftsman'],
        'rate_range': (800, 1800)
      },
      'painter': {
        'specializations': ['interior painting','exterior painting','waterproofing','polish','texture work'],
        'certifications': ['PSDA Certified'],
        'rate_range': (700, 1500)
      },
      'appliance_repair': {
        'specializations': ['refrigerator','washing machine','microwave','television','water dispenser'],
        'certifications': ['Samsung Authorized','LG Trained','OEM Certified'],
        'rate_range': (600, 1400)
      },
      'security_guard': {
        'specializations': ['event security','residential','commercial','armed','unarmed'],
        'certifications': ['PSCA Licensed','Ex-Army','Ex-Police'],
        'rate_range': (500, 1200)
      },
      'gardener': {
        'specializations': ['lawn mowing','plant care','tree trimming','landscaping','kitchen garden'],
        'certifications': ['Horticulture Diploma'],
        'rate_range': (400, 1000)
      },
      'driver': {
        'specializations': ['car rental','daily commute','event driver','delivery','airport pickup'],
        'certifications': ['Professional Driving License','PSV License'],
        'rate_range': (600, 1500)
      },
      'nurse_caretaker': {
        'specializations': ['elderly care','post-surgery','child care','physiotherapy assistant','medical monitoring'],
        'certifications': ['PMDC Registered','Nursing Diploma','First Aid Certified'],
        'rate_range': (1000, 2500)
      },
      'mason_mistri': {
        'specializations': ['tile work','cement work','boundary wall','room addition','bathroom renovation'],
        'certifications': ['PSDA Certified','Master Mason'],
        'rate_range': (800, 1800)
      },
      'cleaner': {
        'specializations': ['deep cleaning','sofa cleaning','carpet cleaning','office cleaning','post-construction cleaning'],
        'certifications': ['TEVITA Certified'],
        'rate_range': (500, 1200)
      }
    }

    sectors = ['G-13', 'F-7', 'I-8', 'G-11', 'E-7', 'F-10', 'H-13', 'Bani Gala', 'DHA Phase 2', 'Bahria Phase 7']
    names = ['Ahmed Khan', 'Bilal Ali', 'Zeeshan Ahmed', 'Hamza Malik', 'Usman Qureshi', 'Omar Farooq', 'Sajid Mehmood', 'Arsalan Shah', 'Faisal Javed', 'Kamran Sheikh']
    last_names = ['Khan', 'Ali', 'Ahmed', 'Malik', 'Qureshi', 'Farooq', 'Mehmood', 'Shah', 'Javed', 'Sheikh']

    for cat, details in new_categories.items():
        for i in range(10):
            p_id = f"worker_{cat}_{i+1}"
            name = f"{random.choice(names).split()[0]} {random.choice(last_names)}"
            sector = random.choice(sectors)
            
            # Simple lat/lng box for Islamabad
            lat = round(random.uniform(33.6, 33.7), 6)
            lng = round(random.uniform(72.9, 73.1), 6)
            
            new_worker = {
                "id": p_id,
                "name": name,
                "category": cat,
                "sector": sector,
                "lat": lat,
                "lng": lng,
                "rating": round(random.uniform(3.8, 5.0), 1),
                "review_count": random.randint(5, 150),
                "on_time_score": round(random.uniform(0.85, 0.99), 2),
                "hourly_rate_pkr": random.randint(details['rate_range'][0], details['rate_range'][1]),
                "specializations": random.sample(details['specializations'], k=random.randint(2, 4)),
                "certifications": [random.choice(details['certifications'])],
                "years_experience": random.randint(2, 15),
                "status": "active"
            }
            providers.append(new_worker)

    with open('data/providers.json', 'w', encoding='utf-8') as f:
        json.dump(providers, f, indent=2, ensure_ascii=False)
    
    print(f"Dataset expanded. Total providers: {len(providers)}")

if __name__ == "__main__":
    expand_providers()
