import sys
import os

# Add root to sys.path
sys.path.append(os.getcwd())

from agents.nlp_pipeline import parse_request

try:
    result = parse_request("Ac technician at g-15")
    print(result)
except Exception as e:
    print(f"Error: {e}")
