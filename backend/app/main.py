from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db
from app.routes import auth, assistant, analytics
from app.services.os_executor import get_system_telemetry

app = FastAPI(title="Bangu AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    init_db()

app.include_router(auth.router)
app.include_router(assistant.router)
app.include_router(analytics.router)

@app.get("/")
def root():
    return {"message": "Bangu AI Backend is running smoothly!"}

@app.get("/api/system/status")
def system_status():
    return get_system_telemetry()
