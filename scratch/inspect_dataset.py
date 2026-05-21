import pandas as pd

try:
    df = pd.read_excel(r"E:\Compitition\khidmat-ai\KhidmatAI_Training_Dataset.xlsx")
    print("Columns:", df.columns.tolist())
    print("\nFirst 5 rows:")
    print(df.head())
    print("\nInfo:")
    print(df.info())
except Exception as e:
    print(f"Error: {e}")
