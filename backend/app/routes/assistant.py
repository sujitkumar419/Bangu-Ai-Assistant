from datetime import datetime
from fastapi import APIRouter, Depends
from app.schemas import CommandRequest, ContactCreate
from app.database import get_db_connection
from app.routes.auth import get_current_user
from app.services.os_executor import get_system_telemetry
from app.services.ai_brain import process_command_with_brain
from app.services.voice_engine import text_to_speech_base64, AVAILABLE_VOICES
from ml_pipeline.train_dl_intent import predict_intent

router = APIRouter(prefix="/api/assistant", tags=["Assistant"])

@router.get("/voices")
def list_voices():
    return {"voices": AVAILABLE_VOICES}

@router.post("/command")
async def handle_command(req: CommandRequest, current_user: dict = Depends(get_current_user)):
    intent = predict_intent(req.command)

    user_name = current_user['username'] if current_user else 'Friend'
    brain_result = process_command_with_brain(
        user_name=user_name,
        command=req.command,
        intent=intent,
        confirmed=req.confirmed,
        pending_action=req.pending_action
    )

    telemetry = get_system_telemetry()
    now = datetime.now()
    user_id = current_user["id"] if current_user else None

    conn = get_db_connection()

    conn.execute(
        '''INSERT INTO activity_logs
        (user_id, command_text, response_text, intent, action_taken, cpu_usage, ram_usage, hour_of_day, day_of_week)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)''',
        (
            user_id,
            req.command,
            brain_result["reply"],
            intent,
            brain_result["action_taken"],
            telemetry["cpu_usage"],
            telemetry["ram_usage"],
            now.hour,
            now.weekday()
        )
    )

    conn.commit()
    conn.close()

    voice_id = req.voice_id or (
        current_user["preferred_voice"] if current_user else "hi-IN-SwaraNeural"
    )

    audio_b64 = await text_to_speech_base64(brain_result["reply"], voice_id)

    return {
        "reply": brain_result["reply"],
        "intent": intent,
        "action_taken": brain_result["action_taken"],
        "requires_confirmation": brain_result["requires_confirmation"],
        "pending_action": brain_result["pending_action"],
        "audio_base64": audio_b64,
        "telemetry": telemetry
    }

@router.get("/history")
def get_history(current_user: dict = Depends(get_current_user)):
    conn = get_db_connection()

    if current_user:
        rows = conn.execute(
            "SELECT * FROM activity_logs WHERE user_id = ? ORDER BY id DESC LIMIT 25",
            (current_user["id"],)
        ).fetchall()
    else:
        rows = conn.execute(
            "SELECT * FROM activity_logs ORDER BY id DESC LIMIT 25"
        ).fetchall()

    conn.close()

    return {"history": [dict(r) for r in rows][::-1]}

@router.post("/contacts")
def add_contact(contact: ContactCreate, current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"] if current_user else None

    conn = get_db_connection()

    conn.execute(
        "INSERT INTO contacts (user_id, name, phone, email) VALUES (?, ?, ?, ?)",
        (user_id, contact.name, contact.phone, contact.email)
    )

    conn.commit()
    conn.close()

    return {"status": "Contact saved"}

