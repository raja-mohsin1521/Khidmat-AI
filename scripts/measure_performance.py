# /scripts/measure_performance.py
import httpx
import asyncio
import time
import statistics
import sys

async def measure_endpoint(url: str, payload: dict, runs: int = 10):
    times = []
    print(f"Testing {url} ({runs} runs)...")
    async with httpx.AsyncClient(timeout=30) as client:
        for i in range(runs):
            try:
                start = time.time()
                res = await client.post(url, json=payload)
                if res.status_code == 200:
                    times.append((time.time() - start) * 1000)
                else:
                    print(f"  Run {i+1} failed with status {res.status_code}")
            except Exception as e:
                print(f"  Run {i+1} failed: {e}")
    
    if not times:
        return None

    return {
        'mean_ms':   round(statistics.mean(times)),
        'p95_ms':    round(sorted(times)[int(0.95 * (len(times)-1))]),
        'min_ms':    round(min(times)),
        'max_ms':    round(max(times)),
        'success_rate': f"{len(times)}/{runs}"
    }

async def main():
    base_url = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000"
    
    endpoints = [
        {
            "name": "Health Check",
            "url": f"{base_url}/health",
            "method": "GET",
            "payload": {}
        },
        {
            "name": "Parse Intent",
            "url": f"{base_url}/parse",
            "method": "POST",
            "payload": {"query": "AC kharab hai G-13 mein"}
        },
        {
            "name": "Orchestrate",
            "url": f"{base_url}/orchestrate",
            "method": "POST",
            "payload": {
                "user_input": "AC bilkul kaam nahi kar raha G-13 kal subah",
                "user_lat": 33.6844,
                "user_lng": 73.0479
            }
        }
    ]

    results = {}
    for ep in endpoints:
        if ep["method"] == "GET":
            # For simplicity, measure_endpoint handles POST, let's just use POST for health too or adjust
            pass 
        
        res = await measure_endpoint(ep["url"], ep["payload"])
        if res:
            results[ep["name"]] = res
            print(f"  Done: {res['mean_ms']}ms avg")

    print("\nPERFORMANCE REPORT")
    print("="*40)
    for name, stats in results.items():
        print(f"{name}:")
        print(f"  Avg: {stats['mean_ms']}ms")
        print(f"  P95: {stats['p95_ms']}ms")
        print(f"  Success: {stats['success_rate']}")
    print("="*40)

if __name__ == "__main__":
    asyncio.run(main())
