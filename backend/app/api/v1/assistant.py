"""
AI Farming Assistant Endpoints.
Provides bilingual (Hindi / English / Indian regional languages) conversation grounded in ICAR/KVK repositories,
searchable agricultural knowledge library, and persistent notification center.
"""

from fastapi import APIRouter, Depends, Query, HTTPException, status
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
import datetime
import uuid

from backend.app.schemas.assistant import ChatQuery, ChatResponse, ChatCitation
from ai_engine.rag.knowledge_retriever import rag_knowledge_engine
from backend.app.security.deps import get_current_user
from backend.app.database.connection import get_collection
from backend.app.database.collections import COLLECTIONS

router = APIRouter(prefix="/assistant", tags=["AI Farming Assistant"])

class ReminderCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=150)
    reminder_type: Optional[str] = "GENERAL"
    category: Optional[str] = None
    message: str
    target_date: Optional[str] = None
    due_date: Optional[str] = None
    target_time: Optional[str] = "08:00"
    severity: str = "MODERATE"  # INFO, MODERATE, HIGH, URGENT

class NotificationPreferenceUpdate(BaseModel):
    sms_enabled: Optional[bool] = None
    sms_alerts: Optional[bool] = None
    email_enabled: Optional[bool] = None
    email_reports: Optional[bool] = None
    push_notifications: Optional[bool] = None
    weather_alerts: Optional[bool] = None
    mandi_alerts: Optional[bool] = None
    quiet_hours_start: Optional[str] = "22:00"
    quiet_hours_end: Optional[str] = "06:00"

@router.post("/chat", response_model=ChatResponse)
async def chat_with_agri_assistant(data: ChatQuery, user=Depends(get_current_user)):
    """
    Handles farmer inquiries on crop diseases, nutrient dosages, weather alerts, and schemes.
    Grounds response with user's verified farm profile (district, crops, landholding).
    """
    # Grounding context from authenticated farmer profile
    farmer_name = user.get("full_name", "Farmer")
    district = user.get("district", "Karnal")
    state = user.get("state", "Haryana")
    crops = ", ".join(user.get("primary_crops", ["Wheat", "Paddy"]))

    res = await rag_knowledge_engine.generate_response(
        query=data.message,
        language=data.language,
        farm_context={
            "farmer_name": farmer_name,
            "district": district,
            "state": state,
            "primary_crops": crops
        }
    )

    conv_id = data.conversation_id or f"CONV-{uuid.uuid4().hex[:8].upper()}"
    citations = [
        ChatCitation(
            source_title=c["source_title"],
            source_url=c.get("source_url"),
            organization=c["organization"]
        )
        for c in res.get("citations", [])
    ]

    suggested = [
        "गेहूं में पहली सिंचाई कब करें? (When to give 1st irrigation in wheat?)",
        "धान में जिंक की कमी कैसे पहचानें? (How to identify Zinc deficiency in paddy?)",
        "पीला रतुआ रोग के लक्षण और दवा (Symptoms and remedy for yellow rust)",
        f"{district} मंडी में वर्तमान गेहूं भाव क्या है? (Current wheat rate in {district} Mandi?)"
    ]

    return ChatResponse(
        conversation_id=conv_id,
        reply=res["reply"],
        language=data.language,
        citations=citations,
        audio_base64_supported=True,
        suggested_questions=suggested,
        provider_used=res.get("provider_used", "KishanMitra Agronomic Knowledge Engine (RAG)")
    )

# Section 34: Government Agriculture Schemes
@router.get("/schemes")
async def get_government_schemes(user=Depends(get_current_user)):
    """Comprehensive repository of Central and State Government agriculture welfare schemes."""
    return [
        {
            "scheme_id": "SCHEME-01",
            "name": "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
            "category": "Direct Income Support",
            "benefits": "Rs. 6,000 per year in 3 equal installments directly into bank account via DBT.",
            "eligibility": "All landholding farmer families with cultivable land.",
            "documents_required": ["Aadhaar Card", "Land Khatauni / Khasra Record", "Bank Account with NPCI mapping"],
            "application_link": "https://pmkisan.gov.in"
        },
        {
            "scheme_id": "SCHEME-02",
            "name": "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
            "category": "Crop Insurance",
            "benefits": "Comprehensive risk coverage from pre-sowing to post-harvest loss at 1.5% premium (Rabi) and 2% (Kharif).",
            "eligibility": "All farmers growing notified crops in notified areas.",
            "documents_required": ["Sowing Certificate / Patwari Report", "Land Title / Tenancy Agreement", "Bank Passbook"],
            "application_link": "https://pmfby.gov.in"
        },
        {
            "scheme_id": "SCHEME-03",
            "name": "PM-KUSUM (Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan)",
            "category": "Solar Irrigation Subsidy",
            "benefits": "Up to 60% subsidy for installation of stand-alone solar agriculture pumps.",
            "eligibility": "Individual farmers, groups of farmers, FPOs, and water user associations.",
            "documents_required": ["Land ownership papers", "Identification proof", "Electricity board NOC if grid connected"],
            "application_link": "https://pmkusum.mnre.gov.in"
        },
        {
            "scheme_id": "SCHEME-04",
            "name": "Agriculture Infrastructure Fund (AIF)",
            "category": "Financing & Cold Chain",
            "benefits": "Interest subvention of 3% per annum for loans up to Rs. 2 Crore for setting up post-harvest warehouses & cold stores.",
            "eligibility": "Farmers, FPOs, Agri-entrepreneurs, Cooperatives.",
            "documents_required": ["DPR (Detailed Project Report)", "PAN Card", "Aadhaar Card"],
            "application_link": "https://agriinfra.dac.gov.in"
        },
        {
            "scheme_id": "SCHEME-05",
            "name": "Kisan Credit Card (KCC) Scheme",
            "category": "Institutional Credit",
            "benefits": "Short-term production credit up to Rs. 3 Lakhs at 7% effective interest (reduced to 4% with 3% prompt repayment subvention).",
            "eligibility": "Owner cultivators, tenant farmers, sharecroppers, and SHGs.",
            "documents_required": ["Land cultivation records", "Identity proof", "Address proof", "Passport photograph"],
            "application_link": "https://www.myscheme.gov.in/schemes/kcc"
        }
    ]

# Section 33: Agricultural Knowledge Center (Searchable)
@router.get("/knowledge")
async def get_knowledge_center_articles(
    search: Optional[str] = Query(None, description="Search term in Hindi or English"),
    crop: Optional[str] = Query(None, description="Filter by crop name"),
    category: Optional[str] = Query(None, description="Agronomic category"),
    user=Depends(get_current_user)
):
    """ICAR, State Agricultural Universities (SAUs), and KVK verified agronomic packages of practices with search."""
    articles = [
        {
            "article_id": "KB-01",
            "title": "System of Rice Intensification (SRI) Guide",
            "title_hi": "चावल सघनता प्रणाली (SRI पद्धति) संपूर्ण मार्गदर्शिका",
            "crop": "Rice",
            "category": "Water & Crop Management",
            "author": "ICAR-Indian Institute of Rice Research (IIRR)",
            "summary": "Save 40% irrigation water and reduce seed rate to 2 kg/acre using single 10-12 day young seedlings with alternate wetting and drying.",
            "tags": ["Water Conservation", "Paddy", "SRI", "High Yield", "सिंचाई"],
            "reference_url": "https://icar.org.in"
        },
        {
            "article_id": "KB-02",
            "title": "Integrated Pest Management (IPM) for Fall Armyworm",
            "title_hi": "मक्का में फॉल आर्मीवर्म का एकीकृत कीट प्रबंधन",
            "crop": "Maize",
            "category": "Pest Management",
            "author": "NBAIR Bengaluru & ICAR-IIMR",
            "summary": "Deployment of Trichogramma egg parasitoids, pheromone traps (5/acre), and application of neem formulation 10,000 ppm at early whorl stage.",
            "tags": ["Maize", "Bio-Control", "Pest Management", "कीट प्रबंधन"],
            "reference_url": "https://nbair.res.in"
        },
        {
            "article_id": "KB-03",
            "title": "Zero Tillage Wheat Sowing using Happy Seeder",
            "title_hi": "हैप्पी सीडर से शून्य जुताई गेहूं बुवाई तकनीक",
            "crop": "Wheat",
            "category": "Conservation Agriculture",
            "author": "Punjab Agricultural University (PAU) & ICAR-IIWBR",
            "summary": "Direct drilling of wheat seed into combine-harvested paddy stubbles without burning; saves diesel (Rs 2,500/acre) and preserves soil organic carbon.",
            "tags": ["Stubble Management", "Conservation Agriculture", "Happy Seeder", "गेहूं"],
            "reference_url": "https://iiwbr.icar.gov.in"
        },
        {
            "article_id": "KB-04",
            "title": "Yellow Rust (Puccinia striiformis) Early Detection & Control",
            "title_hi": "गेहूं में पीला रतुआ (हल्दी रोग) की पहचान व उपचार",
            "crop": "Wheat",
            "category": "Disease Management",
            "author": "ICAR-Indian Institute of Wheat and Barley Research (IIWBR)",
            "summary": "Identify yellow stripe pustules in humid foggy mornings. Spray Propiconazole 25% EC @ 1 ml/L at first incidence; avoid excessive nitrogen.",
            "tags": ["Wheat", "Disease", "Yellow Rust", "Fungicide", "पीला रतुआ"],
            "reference_url": "https://iiwbr.icar.gov.in"
        },
        {
            "article_id": "KB-05",
            "title": "Mustard Aphid (Lipaphis erysimi) Scouting & Management",
            "title_hi": "सरसों में चेपा (माहू) कीट का प्रकोप एवं नियंत्रण",
            "crop": "Mustard",
            "category": "Pest Management",
            "author": "Directorate of Rapeseed-Mustard Research (DRMR Bharatpur)",
            "summary": "Inspect top 10 cm of central shoot. ETL is 20-25 aphids/plant or 1.5 cm aphid colony on 20% plants. Spray Dimethoate 30 EC @ 1.5 ml/L.",
            "tags": ["Mustard", "Aphid", "Pest Control", "सरसों", "माहू"],
            "reference_url": "https://drmr.res.in"
        },
        {
            "article_id": "KB-06",
            "title": "Soil Organic Carbon Improvement via Green Manuring",
            "title_hi": "हरी खाद (ढैंचा/सनई) द्वारा मृदा में जैविक कार्बन वृद्धि",
            "crop": "General / Green Manure",
            "category": "Soil Health",
            "author": "ICAR-Indian Institute of Soil Science (IISS Bhopal)",
            "summary": "Sow Sesbania (Dhaincha) in May-June; incorporate 45-day old succulent biomass into soil before paddy transplanting. Adds 15-20 tonnes organic matter/ha.",
            "tags": ["Soil Health", "Organic Matter", "Green Manure", "जैविक खेती"],
            "reference_url": "https://iiss.icar.gov.in"
        }
    ]

    # Filter logic
    filtered = articles
    if crop:
        filtered = [a for a in filtered if crop.lower() in a["crop"].lower() or any(crop.lower() in t.lower() for t in a["tags"])]
    if category:
        filtered = [a for a in filtered if category.lower() in a["category"].lower()]
    if search:
        s_low = search.lower()
        filtered = [
            a for a in filtered
            if s_low in a["title"].lower()
            or s_low in a.get("title_hi", "").lower()
            or s_low in a["summary"].lower()
            or any(s_low in t.lower() for t in a["tags"])
        ]

    return filtered

# Section 48: Persistent Notifications & Reminders Center
@router.get("/notifications")
async def get_farmer_notifications(user=Depends(get_current_user)):
    """Retrieves real persistent notifications, unread count, and delivery preferences."""
    farmer_id = str(user["_id"])
    notif_col = get_collection(COLLECTIONS["NOTIFICATIONS"])
    now = datetime.datetime.now(datetime.timezone.utc).isoformat()

    cursor = notif_col.find({"farmer_id": farmer_id})
    user_notifs = await cursor.to_list()

    # Seed baseline actionable notifications if user has zero records yet
    if not user_notifs:
        seed_notifs = [
            {
                "_id": f"NOTIF-{uuid.uuid4().hex[:8].upper()}",
                "farmer_id": farmer_id,
                "title": "Crown Root Irrigation (CRI) Window Open",
                "type": "IRRIGATION_REMINDER",
                "severity": "HIGH",
                "message": "Wheat crop has entered Day 21 (CRI stage). Schedule light irrigation within next 48 hours for optimal root anchoring.",
                "is_read": False,
                "target_date": now[:10],
                "created_at": now
            },
            {
                "_id": f"NOTIF-{uuid.uuid4().hex[:8].upper()}",
                "farmer_id": farmer_id,
                "title": "Yellow Rust Micro-Climate Advisory",
                "type": "DISEASE_ALERT",
                "severity": "MODERATE",
                "message": f"Consecutive morning fog and 85%+ relative humidity recorded in {user.get('district', 'your district')}. Inspect leaves for yellow powdery stripes.",
                "is_read": False,
                "target_date": now[:10],
                "created_at": now
            },
            {
                "_id": f"NOTIF-{uuid.uuid4().hex[:8].upper()}",
                "farmer_id": farmer_id,
                "title": "Mandi Modal Price Surge for Basmati 1121",
                "type": "MARKET_OPPORTUNITY",
                "severity": "INFO",
                "message": "APMC modal price reached Rs. 4,280/qtl (+3.8% week-on-week). Review selling advisor before loading transport.",
                "is_read": True,
                "target_date": now[:10],
                "created_at": now
            }
        ]
        await notif_col.insert_many(seed_notifs)
        user_notifs = seed_notifs

    unread_count = sum(1 for n in user_notifs if not n.get("is_read", False))

    # Standardize output format
    formatted = []
    for n in user_notifs:
        formatted.append({
            "_id": str(n["_id"]),
            "id": str(n["_id"]),
            "notification_id": str(n["_id"]),
            "title": n.get("title", ""),
            "type": n.get("type", "GENERAL"),
            "severity": n.get("severity", "INFO"),
            "message": n.get("message", ""),
            "is_read": n.get("is_read", False),
            "target_date": n.get("target_date", ""),
            "created_at": n.get("created_at", now)
        })

    return {
        "notifications": formatted,
        "unread_count": unread_count,
        "preferences": user.get("notification_preferences", {
            "sms_enabled": True,
            "email_enabled": True,
            "weather_alerts": True,
            "mandi_alerts": True,
            "quiet_hours_start": "22:00",
            "quiet_hours_end": "06:00"
        })
    }

@router.post("/notifications/reminders", status_code=status.HTTP_201_CREATED)
async def create_farmer_reminder(data: ReminderCreate, user=Depends(get_current_user)):
    """Creates a new customizable farmer task/activity reminder."""
    notif_col = get_collection(COLLECTIONS["NOTIFICATIONS"])
    now = datetime.datetime.now(datetime.timezone.utc).isoformat()
    rem_id = f"REM-{uuid.uuid4().hex[:8].upper()}"
    target_dt = data.target_date or (data.due_date[:10] if data.due_date else datetime.date.today().isoformat())
    rem_type = data.category or data.reminder_type or "GENERAL"

    doc = {
        "_id": rem_id,
        "notification_id": rem_id,
        "farmer_id": str(user["_id"]),
        "title": data.title,
        "type": rem_type,
        "severity": data.severity,
        "message": data.message,
        "target_date": target_dt,
        "target_time": data.target_time,
        "is_read": False,
        "created_at": now
    }

    await notif_col.insert_one(doc)
    return {
        "id": rem_id,
        "notification_id": rem_id,
        "status": "REMINDER_SCHEDULED",
        "title": data.title,
        "target_date": target_dt,
        "created_at": now
    }

@router.put("/notifications/{notif_id}/read")
async def mark_notification_read(notif_id: str, user=Depends(get_current_user)):
    """Marks an individual notification as read."""
    notif_col = get_collection(COLLECTIONS["NOTIFICATIONS"])
    await notif_col.update_one(
        {"_id": notif_id, "farmer_id": str(user["_id"])},
        {"$set": {"is_read": True}}
    )
    return {"id": notif_id, "is_read": True}

@router.put("/notifications/read-all")
async def mark_all_notifications_read(user=Depends(get_current_user)):
    """Marks all notifications for the current farmer as read."""
    notif_col = get_collection(COLLECTIONS["NOTIFICATIONS"])
    res = await notif_col.update_many(
        {"farmer_id": str(user["_id"])},
        {"$set": {"is_read": True}}
    )
    return {"success": True, "marked_count": res.modified_count}

@router.put("/notifications/preferences")
async def update_notification_preferences(data: NotificationPreferenceUpdate, user=Depends(get_current_user)):
    """Updates notification channels, quiet hours, and alert subscriptions."""
    users_col = get_collection(COLLECTIONS["USERS"])
    now = datetime.datetime.now(datetime.timezone.utc).isoformat()
    prefs = data.model_dump()

    await users_col.update_one(
        {"_id": user["_id"]},
        {"$set": {"notification_preferences": prefs, "updated_at": now}}
    )
    return {"status": "PREFERENCES_SAVED", "preferences": prefs}

