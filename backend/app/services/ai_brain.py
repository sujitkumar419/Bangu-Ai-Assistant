import json
import re
from google import genai
from app.config import settings
from app.services.os_executor import (
    open_application,
    search_youtube,
    take_screenshot,
    control_volume,
    organize_downloads,
    send_whatsapp_message,
    send_gmail_email,
    get_system_telemetry
)

SYSTEM_PROMPT = '''
You are Bangu AI, a warm, intelligent, natural-speaking AI assistant created and developed by Sujit Kumar (AI & Data Science Engineer, Founder of Mewar Innovators Hub). Currently you are talking to {user_name}. Always address the current user by their name ({user_name}), and whenever anyone asks who created, built, or developed you, always proudly state that Sujit Kumar created you.
Respond in natural, conversational Hinglish unless the user speaks purely in English.
Keep responses crisp, helpful, and natural (2-3 sentences max).

Supported actions:
1. {"action": "open_app", "target": "vscode|chrome|youtube|terminal|or search term"}
2. {"action": "youtube_search", "query": "search query"}
3. {"action": "screenshot"}
4. {"action": "volume", "mode": "mute|up|down"}
5. {"action": "organize_downloads"}
6. {"action": "confirm_whatsapp", "phone": "number_or_name", "message": "formatted message"}
7. {"action": "confirm_email", "to_email": "email", "subject": "professional subject", "body": "well-written email body"}

If an action is needed, output JSON on the first line followed by a natural Hinglish reply.
For normal conversation, coding questions, or analytics discussion, reply naturally without JSON.
'''

def process_command_with_brain(command: str, intent: str, confirmed: bool = False, pending_action: dict = None, user_name: str = 'Friend') -> dict:
    if confirmed and pending_action:
        act = pending_action.get("action")

        if act == "confirm_whatsapp":
            res = send_whatsapp_message(
                pending_action.get("phone", ""),
                pending_action.get("message", "")
            )
            return {
                "reply": res,
                "action_taken": "WhatsApp Sent",
                "requires_confirmation": False,
                "pending_action": None
            }

        elif act == "confirm_email":
            res = send_gmail_email(
                pending_action.get("to_email", ""),
                pending_action.get("subject", ""),
                pending_action.get("body", "")
            )
            return {
                "reply": res,
                "action_taken": "Email Sent",
                "requires_confirmation": False,
                "pending_action": None
            }

    if not settings.GEMINI_API_KEY or "your_gemini" in settings.GEMINI_API_KEY:
        cmd_lower = command.lower()

        if "vs code" in cmd_lower or "vscode" in cmd_lower:
            msg = open_application("vscode")
            return {"reply": msg, "action_taken": "Opened VS Code", "requires_confirmation": False, "pending_action": None}

        elif "chrome" in cmd_lower:
            msg = open_application("chrome")
            return {"reply": msg, "action_taken": "Opened Chrome", "requires_confirmation": False, "pending_action": None}

        elif "youtube" in cmd_lower:
            q = cmd_lower.replace("youtube", "").replace("par", "").replace("chalao", "").replace("search", "").strip()
            msg = search_youtube(q) if q else open_application("youtube")
            return {"reply": msg, "action_taken": "YouTube Action", "requires_confirmation": False, "pending_action": None}

        elif "screenshot" in cmd_lower:
            msg = take_screenshot()
            return {"reply": msg, "action_taken": "Screenshot Saved", "requires_confirmation": False, "pending_action": None}

        elif "mute" in cmd_lower or "volume" in cmd_lower:
            mode = "mute" if "mute" in cmd_lower else ("up" if "up" in cmd_lower or "badha" in cmd_lower else "down")
            msg = control_volume(mode)
            return {"reply": msg, "action_taken": f"Volume {mode}", "requires_confirmation": False, "pending_action": None}

        elif "organize" in cmd_lower or "downloads" in cmd_lower:
            msg = organize_downloads()
            return {"reply": msg, "action_taken": "Organized Downloads", "requires_confirmation": False, "pending_action": None}

        elif "stats" in cmd_lower or "health" in cmd_lower or "cpu" in cmd_lower:
            t = get_system_telemetry()
            return {
                "reply": f"Abhi aapke laptop ka CPU usage {t['cpu_usage']}% aur RAM {t['ram_usage']}% hai. System bilkul smooth chal raha hai!",
                "action_taken": "System Health Check",
                "requires_confirmation": False,
                "pending_action": None
            }

        return {
            "reply": f"Maine aapka message '{command}' ({intent} mode) samajh liya hai! Full AI conversation ke liye backend/.env mein apni Gemini API Key add karein.",
            "action_taken": "Fallback Response",
            "requires_confirmation": False,
            "pending_action": None
        }

    try:
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        prompt = f"{SYSTEM_PROMPT.replace("{user_name}", user_name)}\nDetected Intent: {intent}\nUser Command: {command}"
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        raw_text = response.text.strip()
        json_match = re.search(r"(\{.*?\})", raw_text, re.DOTALL)

        action_taken = "Conversation"
        requires_confirmation = False
        new_pending = None
        reply_text = raw_text

        if json_match:
            try:
                action_data = json.loads(json_match.group(1))
                reply_text = raw_text.replace(json_match.group(1), "").strip()
                act = action_data.get("action")

                if act == "open_app":
                    exec_msg = open_application(action_data.get("target", ""))
                    action_taken = exec_msg

                elif act == "youtube_search":
                    exec_msg = search_youtube(action_data.get("query", ""))
                    action_taken = exec_msg

                elif act == "screenshot":
                    exec_msg = take_screenshot()
                    action_taken = exec_msg

                elif act == "volume":
                    exec_msg = control_volume(action_data.get("mode", "mute"))
                    action_taken = exec_msg

                elif act == "organize_downloads":
                    exec_msg = organize_downloads()
                    action_taken = exec_msg

                elif act in ["confirm_whatsapp", "confirm_email"]:
                    requires_confirmation = True
                    new_pending = action_data
                    action_taken = "Awaiting User Confirmation"

                    if not reply_text:
                        reply_text = "Maine message draft kar diya hai. Kya main isse send kar doon?"

            except json.JSONDecodeError:
                pass

        return {
            "reply": reply_text,
            "action_taken": action_taken,
            "requires_confirmation": requires_confirmation,
            "pending_action": new_pending
        }

    except Exception as e:
        return {
            "reply": f"AI Brain se connect karne mein thoda issue aaya: {str(e)}",
            "action_taken": "Error",
            "requires_confirmation": False,
            "pending_action": None
        }




