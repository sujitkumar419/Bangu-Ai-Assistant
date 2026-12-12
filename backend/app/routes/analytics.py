from datetime import datetime
from fastapi import APIRouter, Depends
from app.routes.auth import get_current_user
from app.services.os_executor import get_system_telemetry
from ml_pipeline.stats_engine import compute_statistical_insights
from ml_pipeline.train_ml_habit import predict_next_action

router = APIRouter(prefix="/api/analytics", tags=["Data Science & ML"])

@router.get("/overview")
def get_analytics_overview(current_user: dict = Depends(get_current_user)):
    telemetry = get_system_telemetry()
    user_id = current_user["id"] if current_user else None
    now = datetime.now()

    stats_data = compute_statistical_insights(
        current_cpu=telemetry["cpu_usage"],
        current_ram=telemetry["ram_usage"],
        user_id=user_id
    )

    ml_prediction = predict_next_action(
        hour=now.hour,
        day=now.weekday(),
        cpu=telemetry["cpu_usage"],
        ram=telemetry["ram_usage"]
    )

    return {
        "telemetry": telemetry,
        "statistics": stats_data,
        "ml_prediction": ml_prediction
    }
