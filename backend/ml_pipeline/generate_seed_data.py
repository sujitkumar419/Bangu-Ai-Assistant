import random
import pandas as pd
import numpy as np
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "saved_models" / "seed_telemetry.csv"

def generate_dataset(n_samples=600):
    np.random.seed(42)
    random.seed(42)

    samples = [
        ("VS Code open karo aur deep learning folder kholo", "Coding"),
        ("Python script run karke error check karo", "Coding"),
        ("GitHub par code push karna hai", "Coding"),
        ("Chrome open karo aur FastAPI docs search karo", "OS_Control"),
        ("YouTube par CampusX machine learning video chalao", "OS_Control"),
        ("Screenshot le kar save karo", "OS_Control"),
        ("System volume mute kar do", "OS_Control"),
        ("Downloads folder organize kar do", "OS_Control"),
        ("Rahul ko WhatsApp par message bhejo ki 5 baje milte hain", "Communication"),
        ("Sir ko email draft karke bhejo", "Communication"),
        ("WhatsApp message send karo", "Communication"),
        ("Gmail check karke mail bhejo", "Communication"),
        ("Meri aaj ki productivity aur CPU stats batao", "Analytics"),
        ("System health aur Z-score anomaly check karo", "Analytics"),
        ("Peak focus probability kitni hai", "Analytics"),
        ("Hello Bangu kaise ho aaj", "Casual"),
        ("Kuch motivational quote sunao", "Casual"),
        ("Aaj ka weather aur plan kya hai", "Casual")
    ]

    rows = []
    for _ in range(n_samples):
        cmd, intent = random.choice(samples)

        if intent == "Coding":
            hour = int(np.clip(np.random.normal(21, 2), 8, 23))
            cpu = round(np.random.uniform(35, 78), 1)
            ram = round(np.random.uniform(55, 85), 1)
        elif intent == "OS_Control":
            hour = random.randint(9, 22)
            cpu = round(np.random.uniform(20, 55), 1)
            ram = round(np.random.uniform(40, 70), 1)
        elif intent == "Communication":
            hour = random.randint(10, 21)
            cpu = round(np.random.uniform(15, 45), 1)
            ram = round(np.random.uniform(35, 65), 1)
        elif intent == "Analytics":
            hour = random.randint(14, 23)
            cpu = round(np.random.uniform(25, 60), 1)
            ram = round(np.random.uniform(45, 75), 1)
        else:
            hour = random.randint(8, 23)
            cpu = round(np.random.uniform(10, 35), 1)
            ram = round(np.random.uniform(30, 55), 1)

        day_of_week = random.randint(0, 6)

        rows.append({
            "command_text": cmd,
            "intent": intent,
            "cpu_usage": cpu,
            "ram_usage": ram,
            "hour_of_day": hour,
            "day_of_week": day_of_week
        })

    df = pd.DataFrame(rows)
    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(DATA_PATH, index=False)

    print(f"Seed dataset generated with {len(df)} records at {DATA_PATH}")

if __name__ == "__main__":
    generate_dataset()
