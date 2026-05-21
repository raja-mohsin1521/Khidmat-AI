import requests
import json

BASE_URL = "http://localhost:8000"

res = requests.post(f"{BASE_URL}/orchestrate", json={
  "user_input": "AC bilkul kaam nahi kar raha, kal subah G-13 mein technician chahiye, budget zyada nahi hai",
  "user_lat": 33.6844,
  "user_lng": 73.0479
})

print(json.dumps(res.json(), indent=2))
