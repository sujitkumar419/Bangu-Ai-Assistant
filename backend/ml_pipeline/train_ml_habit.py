import pickle
import pandas as pd
from pathlib import Path
from xgboost import XGBClassifier
from sklearn.preprocessing import LabelEncoder

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "saved_models" / "seed_telemetry.csv"
MODEL_PATH = BASE_DIR / "saved_models" / "habit_xgb.pkl"

def train_xgboost_habit():
    df = pd.read_csv(DATA_PATH)

    X = df[["hour_of_day", "day_of_week", "cpu_usage", "ram_usage"]]

    encoder = LabelEncoder()
    y = encoder.fit_transform(df["intent"])

    model = XGBClassifier(
        n_estimators=60,
        max_depth=4,
        learning_rate=0.1,
        eval_metric="mlogloss"
    )

    model.fit(X, y)

    with open(MODEL_PATH, "wb") as f:
        pickle.dump({"model": model, "encoder": encoder}, f)

    print("XGBoost Habit & Next-Action Predictor trained & saved!")

def predict_next_action(hour: int, day: int, cpu: float, ram: float) -> dict:
    if not MODEL_PATH.exists():
        return {
            "predicted_intent": "Coding",
            "probability": 85.0,
            "suggestion": "Launch Deep Learning Workspace"
        }

    with open(MODEL_PATH, "rb") as f:
        bundle = pickle.load(f)

    model = bundle["model"]
    encoder = bundle["encoder"]

    features = pd.DataFrame([{
        "hour_of_day": hour,
        "day_of_week": day,
        "cpu_usage": cpu,
        "ram_usage": ram
    }])

    probs = model.predict_proba(features)[0]
    best_idx = int(probs.argmax())

    intent = str(encoder.inverse_transform([best_idx])[0])
    confidence = round(float(probs[best_idx]) * 100, 1)

    suggestions = {
        "Coding": "Launch VS Code & Deep Learning Workspace",
        "OS_Control": "Organize Downloads & Check System Media",
        "Communication": "Review Pending WhatsApp & Gmail Follow-ups",
        "Analytics": "Inspect Live Telemetry & Z-Score Report",
        "Casual": "Take a Short Break or Check Daily Schedule"
    }

    return {
        "predicted_intent": intent,
        "probability": confidence,
        "suggestion": suggestions.get(intent, "Ready for your next command")
    }

if __name__ == "__main__":
    train_xgboost_habit()
