from typing import Optional, List, Dict, Any
from pydantic import BaseModel

class ChatQuery(BaseModel):
    message: str
    language: str = "hi"  # hi, en, bho, mai, bn, mr, pa, gu, ta, te, kn, ml, or, as
    farm_id: Optional[str] = None
    crop_context: Optional[str] = None
    conversation_id: Optional[str] = None

class ChatCitation(BaseModel):
    source_title: str
    source_url: Optional[str] = None
    organization: str = "ICAR / KVK Agricultural Repository"

class ChatResponse(BaseModel):
    conversation_id: str
    reply: str
    language: str
    citations: List[ChatCitation] = []
    audio_base64_supported: bool = True
    suggested_questions: List[str] = []
    provider_used: str = "KishanMitra Agronomic Knowledge Engine (RAG)"
