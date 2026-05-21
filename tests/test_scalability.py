import asyncio
import httpx
import time
import json
import os

BASE_URL = "http://localhost:8000"

async def fire_request(client, user_input, lat, lng):
    start = time.time()
    try:
        payload = {
            "user_input": user_input,
            "user_lat": lat,
            "user_lng": lng
        }
        response = await client.post(f"{BASE_URL}/orchestrate", json=payload, timeout=60.0)
        duration = time.time() - start
        return {
            "status_code": response.status_code,
            "duration": duration,
            "success": response.status_code == 200
        }
    except Exception as e:
        return {
            "status_code": 500,
            "duration": time.time() - start,
            "success": False,
            "error": str(e)
        }

async def run_load_test(concurrency):
    print(f"\n--- Running Load Test: {concurrency} Concurrent Requests ---")
    async with httpx.AsyncClient() as client:
        tasks = []
        for i in range(concurrency):
            tasks.append(fire_request(client, "AC technician in G-13", 33.6844, 73.0479))
        
        start_total = time.time()
        results = await asyncio.gather(*tasks)
        total_time = time.time() - start_total
        
        successes = [r for r in results if r["success"]]
        durations = [r["duration"] for r in results]
        
        avg_dur = sum(durations) / len(durations) if durations else 0
        max_dur = max(durations) if durations else 0
        
        print(f"Total Time: {total_time:.2f}s")
        print(f"Average Duration: {avg_dur:.2f}s")
        print(f"Max Duration: {max_dur:.2f}s")
        print(f"Success Rate: {len(successes)}/{concurrency}")
        
        return {
            "concurrency": concurrency,
            "total_time": total_time,
            "avg_duration": avg_dur,
            "max_duration": max_dur,
            "success_rate": f"{len(successes)}/{concurrency}"
        }

async def main():
    # Ensure backend is running
    try:
        async with httpx.AsyncClient() as client:
            await client.get(f"{BASE_URL}/health", timeout=2.0)
    except:
        print("Error: Backend is not reachable. Please start main.py first.")
        return

    res_10 = await run_load_test(10)
    res_50 = await run_load_test(50)
    
    # Write results to markdown
    os.makedirs("docs", exist_ok=True)
    with open("docs/cost_latency_analysis.md", "a") as f:
        f.write("\n## Concurrency Test Results\n\n")
        f.write("| Concurrency | Total Time | Avg Latency | Max Latency | Success Rate |\n")
        f.write("|-------------|------------|-------------|-------------|--------------|\n")
        f.write(f"| 10          | {res_10['total_time']:.2f}s | {res_10['avg_duration']:.2f}s | {res_10['max_duration']:.2f}s | {res_10['success_rate']} |\n")
        f.write(f"| 50          | {res_50['total_time']:.2f}s | {res_50['avg_duration']:.2f}s | {res_50['max_duration']:.2f}s | {res_50['success_rate']} |\n")

if __name__ == "__main__":
    asyncio.run(main())
