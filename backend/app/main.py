import psutil, platform
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import app.database
from app.routes import auth, assistant, analytics
import os

app = FastAPI(title="Bangu AI Autonomous Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("static/audio", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.on_event("startup")
def on_startup():
    init_db()

app.include_router(auth.router)
app.include_router(assistant.router)
app.include_router(analytics.router)

@app.get("/")
def root():
    return {"message": "Bangu AI Backend is running smoothly!"}

@app.get("/api/system/status")
def system_status():
    mem = psutil.virtual_memory()
    bat = psutil.sensors_battery()
    return {
        "os": platform.system(),
        "cpu_percent": psutil.cpu_percent(interval=0.2),
        "ram_percent": mem.percent,
        "ram_used_gb": round(mem.used / (1024**3), 1),
        "ram_total_gb": round(mem.total / (1024**3), 1),
        "battery_percent": round(bat.percent) if bat else 100
    }

