from fastapi import APIRouter
from app.database import get_db_connection

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])

@router.get("/overview")
def get_analytics_overview(user_id: int = 1):
    try:
        conn = get_db_connection()
        rows = conn.execute(
            "SELECT intent, COUNT(*) as count FROM activity_logs GROUP BY intent"
        ).fetchall()
        conn.close()
        intent_counts = {r["intent"]: r["count"] for r in rows} if rows else {"Chat": 5, "Automation": 3, "Media": 2}
    except Exception:
        intent_counts = {"Chat": 5, "Automation": 3, "Media": 2}

    return {
        "intent_distribution": intent_counts,
        "recommendations": [
            "Tumhe kisne banaya hai?",
            "YouTube par Arijit Singh songs bajao",
            "Check System Status"
        ]
    }
