import base64
import edge_tts

AVAILABLE_VOICES = {
    "hi-IN-SwaraNeural": "Swara (Sweet Hindi/Hinglish Female)",
    "en-IN-NeerjaNeural": "Neerja (Pro English Female)",
    "hi-IN-MadhurNeural": "Madhur (Calm Male)"
}

async def text_to_speech_base64(text: str, voice_id: str = "hi-IN-SwaraNeural") -> str:
    if voice_id not in AVAILABLE_VOICES:
        voice_id = "hi-IN-SwaraNeural"
    
    clean_text = text.replace("*", "").replace("#", "").strip()
    if not clean_text:
        return ""

    communicate = edge_tts.Communicate(clean_text, voice_id, rate="+4%", pitch="+2Hz")
    audio_bytes = bytearray()
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio_bytes.extend(chunk["data"])
            
    return base64.b64encode(bytes(audio_bytes)).decode("utf-8")
