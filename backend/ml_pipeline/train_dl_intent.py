import pickle
import pandas as pd
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import LabelEncoder
from sklearn.neural_network import MLPClassifier

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "saved_models" / "seed_telemetry.csv"
MODEL_PATH = BASE_DIR / "saved_models" / "intent_dl.pkl"

def train_dl_model():
    df = pd.read_csv(DATA_PATH)
    vectorizer = TfidfVectorizer(max_features=120)
    X = vectorizer.fit_transform(df["command_text"]).toarray()

    encoder = LabelEncoder()
    y = encoder.fit_transform(df["intent"])

    model = MLPClassifier(hidden_layer_sizes=(64, 32), activation="relu", solver="adam", max_iter=300, random_state=42)
    model.fit(X, y)

    with open(MODEL_PATH, "wb") as f:
        pickle.dump({"model": model, "vectorizer": vectorizer, "encoder": encoder}, f)

    print("Deep Learning Neural Network (MLP) Intent Classifier trained & saved!")

def predict_intent(text: str) -> str:
    if not MODEL_PATH.exists():
        return "Casual"
    with open(MODEL_PATH, "rb") as f:
        bundle = pickle.load(f)
    vec = bundle["vectorizer"].transform([text]).toarray()
    pred_idx = bundle["model"].predict(vec)[0]
    return str(bundle["encoder"].inverse_transform([pred_idx])[0])

if __name__ == "__main__":
    train_dl_model()
