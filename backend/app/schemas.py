from pydantic import BaseModel, EmailStr
from typing import Optional, Dict, Any

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserPreferences(BaseModel):
    preferred_voice: Optional[str] = None
    preferred_theme: Optional[str] = None

class CommandRequest(BaseModel):
    command: str
    voice_id: Optional[str] = "hi-IN-SwaraNeural"
    confirmed: Optional[bool] = False
    pending_action: Optional[Dict[str, Any]] = None

class ContactCreate(BaseModel):
    name: str
    phone: Optional[str] = None
    email: Optional[str] = None
