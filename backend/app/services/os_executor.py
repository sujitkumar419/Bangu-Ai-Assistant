import os
import platform
import subprocess
import webbrowser
import shutil
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
from pathlib import Path
import psutil
try:
    import pyautogui
except Exception:
    pyautogui = None
from app.config import settings

CURRENT_OS = platform.system()

def get_system_telemetry() -> dict:
    cpu = psutil.cpu_percent(interval=0.2)
    ram = psutil.virtual_memory().percent
    battery_info = psutil.sensors_battery()
    battery = battery_info.percent if battery_info else 100
    plugged = battery_info.power_plugged if battery_info else True
    return {
        "os": CURRENT_OS,
        "cpu_usage": round(cpu, 1),
        "ram_usage": round(ram, 1),
        "battery": round(battery, 1),
        "plugged": plugged
    }

def open_application(app_name: str) -> str:
    app = app_name.lower().strip()
    try:
        if "vscode" in app or "vs code" in app or "code" in app:
            if CURRENT_OS == "Windows":
                os.system("start code")
            elif CURRENT_OS == "Darwin":
                subprocess.Popen(["open", "-a", "Visual Studio Code"])
            else:
                subprocess.Popen(["code"])
            return "VS Code launch kar diya hai."

        elif "chrome" in app or "browser" in app:
            webbrowser.open("https://google.com/search?q=")
            return "Google Chrome open kar diya hai."

        elif "whatsapp" in app:
            webbrowser.open("https://whatsapp.com")
            return "WhatsApp Web open kar diya hai."

        elif "youtube" in app:
            webbrowser.open("https://youtube.com/results?search_query=")
            return "YouTube open kar diya hai."

        elif "terminal" in app or "powershell" in app:
            if CURRENT_OS == "Windows":
                os.system("start powershell")
            return "Terminal open kar diya hai."

        else:
            webbrowser.open("https://google.com/search?q=" + app_name.strip().replace(" ", "+"))
            return f"Browser mein {app_name} search kar diya hai."
    except Exception as e:
        return f"App open karne mein issue aaya: {str(e)}"

def search_youtube(query: str) -> str:
    url = "https://youtube.com/results?search_query=" + query.strip().replace(" ", "+")
    webbrowser.open(url)
    return f"YouTube par '{query}' search kar diya hai."

def take_screenshot() -> str:
    screenshots_dir = Path.home() / "Pictures" / "Bangu_Screenshots"
    screenshots_dir.mkdir(parents=True, exist_ok=True)
    filename = screenshots_dir / f"bangu_shot_{datetime.now().strftime('%Y%m%d_%H%M%S')}.png"
    if not pyautogui:
        return 'Screenshot feature sirf local desktop mode mein available hai.'
    img = pyautogui.screenshot()
    img.save(str(filename))
    return f"Screenshot save ho gaya hai: {filename.name}"

def control_volume(action: str) -> str:
    if not pyautogui:`n        return "Volume control sirf local desktop mode mein available hai."`n    act = action.lower()
    if "mute" in act or "toggle" in act:
        pyautogui.press("volumemute")
        return "System audio mute/unmute toggle kar diya hai."
    elif "up" in act or "increase" in act:
        for _ in range(5):
            pyautogui.press("volumeup")
        return "Volume badha diya hai."
    elif "down" in act or "decrease" in act:
        for _ in range(5):
            pyautogui.press("volumedown")
        return "Volume kam kar diya hai."
    return "Volume action samajh nahi aaya."

def organize_downloads() -> str:
    downloads = Path.home() / "Downloads"
    if not downloads.exists():
        return "Downloads folder nahi mila."
    
    categories = {
        "Documents": [".pdf", ".docx", ".txt", ".xlsx", ".pptx", ".csv"],
        "Images": [".png", ".jpg", ".jpeg", ".gif", ".webp"],
        "Videos": [".mp4", ".mkv", ".avi", ".mov"],
        "Archives": [".zip", ".rar", ".7z"],
        "Code_Scripts": [".py", ".js", ".html", ".css", ".cpp", ".java"]
    }
    moved_count = 0
    for item in downloads.iterdir():
        if item.is_file():
            ext = item.suffix.lower()
            for folder, exts in categories.items():
                if ext in exts:
                    target_dir = downloads / folder
                    target_dir.mkdir(exist_ok=True)
                    shutil.move(str(item), str(target_dir / item.name))
                    moved_count += 1
                    break
    return f"Downloads folder clean ho gaya hai! Total {moved_count} files organize ki gayi hain."

def send_whatsapp_message(phone: str, message: str) -> str:
    try:
        import pywhatkit
        clean_phone = phone.strip()
        if not clean_phone.startswith("+"):
            clean_phone = "+91" + clean_phone
        pywhatkit.sendwhatmsg_instantly(clean_phone, message, wait_time=10, tab_close=True)
        return f"WhatsApp message {clean_phone} par bhej diya gaya hai!"
    except Exception as e:
        return f"WhatsApp message bhejne mein error aaya: {str(e)}"

def send_gmail_email(to_email: str, subject: str, body: str) -> str:
    if not settings.GMAIL_SENDER_EMAIL or not settings.GMAIL_APP_PASSWORD or "your_email" in settings.GMAIL_SENDER_EMAIL:
        return "Gmail credentials .env file mein set nahi hain. Pehle apna Gmail aur App Password add karein."
    try:
        msg = MIMEMultipart()
        msg["From"] = settings.GMAIL_SENDER_EMAIL
        msg["To"] = to_email
        msg["Subject"] = subject
        msg.attach(MIMEText(body, "plain"))

        with smtplib.SMTP_SSL("https://gmail.com", 465) as server:
            server.login(settings.GMAIL_SENDER_EMAIL, settings.GMAIL_APP_PASSWORD)
            server.send_message(msg)
        return f"Email successfully {to_email} ko send kar diya gaya hai!"
    except Exception as e:
        return f"Email send karne mein error aaya: {str(e)}"




