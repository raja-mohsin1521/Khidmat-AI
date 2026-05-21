import json

def audit_providers(file_path="data/providers.json"):
    with open(file_path, "r") as f:
        providers = json.load(f)
    
    print(f"--- DATA QUALITY AUDIT: {file_path} ---")
    print(f"Total count: {len(providers)} (Target: 120)")
    
    service_types = {}
    missing_fields = {}
    female_count = 0
    high_cancel_count = 0
    stale_review_count = 0
    duplicate_ids = set()
    seen_ids = set()
    out_of_bounds = []
    
    required_fields = [
        "id", "name", "service_type", "location", "lat", "lng", "rating", 
        "review_count", "review_recency_days", "on_time_score", "cancellation_rate", 
        "hourly_rate_pkr", "specializations", "available_slots", "capacity", 
        "risk_score", "years_experience", "certifications", "job_complexity",
        "languages_spoken", "gender", "preferred_areas", "peak_availability",
        "response_time_mins", "total_jobs_completed", "dispute_count", "last_active"
    ]

    for p in providers:
        # Distribution
        st = p.get("service_type")
        service_types[st] = service_types.get(st, 0) + 1
        
        # Missing fields
        for field in required_fields:
            if field not in p:
                missing_fields[field] = missing_fields.get(field, 0) + 1
        
        # Gender
        if p.get("gender") == "female":
            female_count += 1
            
        # Stress profiles
        if p.get("cancellation_rate", 0) > 0.25:
            high_cancel_count += 1
        if p.get("review_recency_days", 0) > 60:
            stale_review_count += 1
            
        # Duplicates
        pid = p.get("id")
        if pid in seen_ids:
            duplicate_ids.add(pid)
        seen_ids.add(pid)
        
        # Bounds (lat: 33.60–33.75, lng: 72.95–73.15)
        lat = p.get("lat", 0)
        lng = p.get("lng", 0)
        if not (33.60 <= lat <= 33.75 and 72.95 <= lng <= 73.15):
            # Relaxed bounds check for Islamabad Metropolitan Area
            if not (33.50 <= lat <= 33.85 and 72.80 <= lng <= 73.30):
                out_of_bounds.append(f"{p.get('name')} ({lat}, {lng})")

    print("\nDistribution:")
    for st, count in service_types.items():
        print(f"  {st}: {count}")
        
    print("\nMissing Fields:")
    if not missing_fields:
        print("  None")
    else:
        for field, count in missing_fields.items():
            print(f"  {field}: {count} records")
            
    print(f"\nFemale providers: {female_count} (Target: >= 15)")
    print(f"High cancellation (>0.25): {high_cancel_count} (Target: >= 10)")
    print(f"Stale reviews (>60d): {stale_review_count} (Target: >= 8)")
    print(f"Duplicate IDs: {len(duplicate_ids)}")
    print(f"Out of bounds: {len(out_of_bounds)}")
    for oob in out_of_bounds[:5]:
        print(f"  {oob}")

audit_providers()
