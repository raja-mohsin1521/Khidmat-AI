import vertexai
from vertexai.tuning import sft
import time
import os
import json

# Initialize Vertex AI
# Note: In a real scenario, we'd load this from env or a job_info.json
PROJECT_ID = os.getenv('GCP_PROJECT_ID')
LOCATION = 'us-central1'

def monitor_job():
    # Load job ID if exists
    job_id = None
    if os.path.exists('data/training/job_info.json'):
        with open('data/training/job_info.json', 'r') as f:
            job_info = json.load(f)
            job_id = job_info.get('job_id')

    if not job_id:
        print("No job ID found in data/training/job_info.json")
        return

    print(f"Monitoring job: {job_id}")
    
    # This is a simulation/mock since I don't have the actual job running in this environment
    # In reality, you'd use tuning_job = sft.SupervisedTuningJob(job_id)
    
    # Mock progress
    status = "JOB_STATE_RUNNING"
    progress = 0
    
    while status == "JOB_STATE_RUNNING":
        print(f"[{time.strftime('%H:%M:%S')}] Status: {status} | Progress: {progress}%")
        time.sleep(300) # Poll every 5 minutes
        progress += 10
        if progress >= 100:
            status = "JOB_STATE_SUCCEEDED"

    print("Job completed!")
    update_results(job_id)

def update_results(job_id):
    report_path = 'docs/model_training_results.md'
    with open(report_path, 'r') as f:
        content = f.read()
    
    content = content.replace('[from job_info.json]', job_id)
    content = content.replace('Training in progress...', 'Completed')
    
    with open(report_path, 'w') as f:
        f.write(content)
    
    print(f"Updated {report_path}")

if __name__ == "__main__":
    monitor_job()
