"""
KishanMitra Agronomic RAG (Retrieval-Augmented Generation) Knowledge Base.
Indexes authoritative agricultural advisories from ICAR, KVKs, and IMD in Hindi and English.
Performs semantic retrieval and generates grounded, cited responses for the AI Farming Assistant.
"""

import math
from typing import Dict, Any, List, Optional
from backend.app.config.settings import settings

KNOWLEDGE_DOCUMENTS = [
    {
        "id": "ICAR-RICE-01",
        "title": "Integrated Nutrient and Water Management in Paddy (Oryza sativa)",
        "organization": "ICAR - Indian Institute of Rice Research (IIRR), Hyderabad",
        "language": "en",
        "keywords": ["rice", "paddy", "urea", "blast", "water", "irrigation", "zinc"],
        "content": (
            "Apply nitrogen in 3 split doses: 25% basal, 40% active tillering, and 35% panicle initiation. "
            "To manage zinc deficiency (Khaira disease), apply Zinc Sulphate (ZnSO4 21%) @ 25 kg/ha basal. "
            "Maintain Alternate Wetting and Drying (AWD) with 2-5 cm water depth to conserve 25-30% irrigation water without yield penalty. "
            "For rice blast control, spray Tricyclazole 75% WP @ 0.6 g/L water upon observing initial spindle-shaped lesions."
        )
    },
    {
        "id": "ICAR-RICE-01-HI",
        "title": "धान की फसल में पोषक तत्व एवं जल प्रबंधन",
        "organization": "भारतीय चावल अनुसंधान संस्थान (आईआईआरआर), हैदराबाद",
        "language": "hi",
        "keywords": ["धान", "चावल", "यूरिया", "ब्लास्ट", "खैरा", "सिंचाई", "जिंक"],
        "content": (
            "धान में नाइट्रोजन (यूरिया) का उपयोग तीन बार में करें: 25% बुवाई/रोपाई के समय, 40% कल्ले फूटते समय और 35% बाली निकलते समय। "
            "खैरा रोग (जिंक की कमी) से बचाव हेतु रोपाई के समय 25 किग्रा/हेक्टेयर जिंक सल्फेट डालें। "
            "वैकल्पिक रूप से खेत को गीला और सूखा (AWD) रखकर 25-30% पानी की बचत की जा सकती है। "
            "ब्लास्ट रोग के लक्षण (आंख के आकार के धब्बे) दिखने पर ट्राइसाइक्लाजोल 75% WP का 0.6 ग्राम प्रति लीटर पानी में छिड़काव करें।"
        )
    },
    {
        "id": "ICAR-WHEAT-02",
        "title": "Scientific Wheat Production, Urea Dosage & Yellow Rust Management",
        "organization": "ICAR - Indian Institute of Wheat and Barley Research (IIWBR), Karnal",
        "language": "en",
        "keywords": ["wheat", "rust", "yellow rust", "irrigation", "crown root", "hd2967", "urea", "nitrogen", "fertilizer", "dose", "dosage"],
        "content": (
            "Recommended nitrogen dosage for irrigated wheat is 120–150 kg N/ha (~2.5 bags of 45 kg Neem-Coated Urea per acre), "
            "applied in 2–3 splits: 1/3 at sowing (basal) with full DAP/MOP, 1/3 at Crown Root Initiation (CRI, 20–25 days after sowing) after first irrigation, and 1/3 at late tillering (40–45 DAS). "
            "The critical stage for first irrigation in wheat is Crown Root Initiation (CRI) at 20–25 days after sowing. "
            "Yellow stripe rust is managed by spraying Propiconazole 25% EC @ 1 ml/L upon first detection of powdery yellow stripes (confirm with local KVK). "
            "Recommended varieties include DBW-187, DBW-303, and HD-3226 for high yield and heat tolerance."
        )
    },
    {
        "id": "ICAR-WHEAT-02-HI",
        "title": "गेहूं उत्पादन, यूरिया मात्रा एवं पीला रतुआ रोकथाम",
        "organization": "भारतीय गेहूं एवं जौ अनुसंधान संस्थान (IIWBR), करनाल",
        "language": "hi",
        "keywords": ["गेहूं", "पीला रतुआ", "सिंचाई", "सीआरआई", "यूरिया", "खाद", "मात्रा", "नाइट्रोजन"],
        "content": (
            "सिंचित गेहूं के लिए अनुशंसित नाइट्रोजन मात्रा 120–150 किग्रा/हेक्टेयर (लगभग 2.5 बोरी 45 किग्रा नीम-लेपित यूरिया प्रति एकड़) है: "
            "एक तिहाई बुवाई पर (पूरे DAP/MOP के साथ), एक तिहाई पहली सिंचाई (सीआरआई, 20–25 दिन) पर और एक तिहाई कल्ले फूटने (40–45 दिन) पर दें। "
            "पीले रतुआ (Yellow Rust) के लक्षण दिखने पर KVK पुष्टि के साथ प्रोपिकोनाजोल 25% EC का 1 मिली प्रति लीटर पानी में छिड़काव करें। "
            "डीबीडब्ल्यू-187, डीबीडब्ल्यू-303 और एचडी-3226 उन्नत किस्में अधिक पैदावार और गर्मी सहन करने में सक्षम हैं।"
        )
    },
    {
        "id": "ICAR-SOIL-03",
        "title": "Soil Health Management and Organic Carbon Improvement Guidelines",
        "organization": "ICAR - Indian Institute of Soil Science (IISS), Bhopal",
        "language": "en",
        "keywords": ["soil", "organic carbon", "ph", "vermicompost", "saline", "npk"],
        "content": (
            "Ideal soil organic carbon (SOC) should exceed 0.75%. In tropical soils with low SOC (<0.5%), incorporate green manuring with Sesbania (Dhaincha) "
            "or apply 5-10 tons of Farm Yard Manure (FYM) per hectare. "
            "For acidic soils (pH < 6.0), apply agricultural lime @ 2-4 tons/ha. For alkaline or sodic soils (pH > 8.5), apply agricultural gypsum based on gypsum requirement (GR)."
        )
    },
    {
        "id": "ICAR-SOIL-03-HI",
        "title": "मृदा स्वास्थ्य प्रबंधन और जैविक कार्बन संवर्धन",
        "organization": "भारतीय मृदा विज्ञान संस्थान (आईआईएसएस), भोपाल",
        "language": "hi",
        "keywords": ["मिट्टी", "जैविक कार्बन", "पीएच", "केंचुआ खाद", "जिप्सम", "ढैंचा"],
        "content": (
            "स्वस्थ मिट्टी में जैविक कार्बन 0.75% से अधिक होना चाहिए। कार्बन बढ़ाने के लिए ढैंचा या सनई की हरी खाद खेत में पलटें अथवा 5-10 टन गोबर की खाद डालें। "
            "अम्लीय मिट्टी (pH 6.0 से कम) में चूना डालें तथा क्षारीय/ऊसर मिट्टी (pH 8.5 से अधिक) में जिप्सम का प्रयोग करें।"
        )
    },
    {
        "id": "IMD-WEATHER-04",
        "title": "Agro-Meteorological Advisory and Extreme Weather Contingency Plan",
        "organization": "India Meteorological Department (IMD) - Agrimet Division, Pune",
        "language": "en",
        "keywords": ["weather", "frost", "heatwave", "rain", "hailstorm", "contingency"],
        "content": (
            "During impending frost alert (temperatures below 4°C), give light evening irrigation to raise soil temperature by 1-2°C. "
            "Create smoke screens using crop residues along northern and western borders of the field. "
            "Postpone spraying operations if wind speed exceeds 15 km/h or rain is forecasted within 12 hours."
        )
    },
    {
        "id": "IMD-WEATHER-04-HI",
        "title": "मौसम आधारित कृषि सलाह और पाला/लू से बचाव",
        "organization": "भारत मौसम विज्ञान विभाग (IMD), पुणे",
        "language": "hi",
        "keywords": ["मौसम", "पाला", "ठंड", "बारिश", "छिड़काव", "तापमान"],
        "content": (
            "शीत ऋतु में पाले की संभावना (तापमान 4 डिग्री से कम) होने पर शाम को हल्की सिंचाई करें जिससे मिट्टी का तापमान बढ़ जाता है। "
            "खेत की उत्तर-पश्चिम दिशा में घास-फूस जलाकर धुआं करें। 15 किमी/घंटे से तेज हवा या बारिश की संभावना में कीटनाशक छिड़काव रोक दें।"
        )
    }
]

class AgronomicRAGRetriever:
    """Retrieves relevant agronomic guidelines and generates cited answers."""

    def search_knowledge(self, query: str, language: str = "en", top_k: int = 2) -> List[Dict[str, Any]]:
        import re as _re
        cleaned_tokens = _re.findall(r"[\w\u0900-\u097F]+", query.lower())
        query_words = set(cleaned_tokens)
        crop_priority = {"wheat", "गेहूं", "rice", "paddy", "धान", "चावल", "soil", "मिट्टी", "weather", "मौसम", "frost", "पाला"}
        scored_docs = []

        for doc in KNOWLEDGE_DOCUMENTS:
            doc_lang = doc.get("language", "en")
            keywords = set(doc.get("keywords", []))
            overlap = len(query_words.intersection(keywords))
            crop_match = len(query_words.intersection(keywords).intersection(crop_priority))

            content_lower = doc["content"].lower()
            content_matches = sum(1 for w in query_words if len(w) > 2 and w in content_lower)

            total_score = (crop_match * 8) + (overlap * 3) + content_matches
            if overlap > 0 or content_matches > 0:
                if doc_lang == language or (language in ["bho", "mai"] and doc_lang == "hi"):
                    total_score += 2
                scored_docs.append((total_score, doc))

        scored_docs.sort(key=lambda x: x[0], reverse=True)
        return [doc for score, doc in scored_docs[:top_k]]

    async def generate_response(
        self,
        query: str,
        language: str = "hi",
        farm_context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        matched_docs = self.search_knowledge(query, language=language, top_k=2)

        # Build citations
        citations = [
            {
                "source_title": doc["title"],
                "source_url": "https://icar.org.in",
                "organization": doc["organization"]
            }
            for doc in matched_docs
        ]

        # Check if live LLM is configured (Gemini / Groq / OpenRouter)
        is_llm_configured = bool(settings.GEMINI_API_KEY or settings.GROQ_API_KEY or settings.OPENROUTER_API_KEY)

        if is_llm_configured and settings.GEMINI_API_KEY:
            # When Gemini API Key is provided, use actual Gemini client
            try:
                import httpx
                # Gemini REST call
                async with httpx.AsyncClient(timeout=10.0) as client:
                    prompt_text = (
                        f"You are KishanMitra, an expert Indian agricultural advisor. "
                        f"Language requested: {language}. Answer clearly, helpfully and concisely. "
                        f"Context: {matched_docs[0]['content'] if matched_docs else ''}\n"
                        f"Question: {query}"
                    )
                    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={settings.GEMINI_API_KEY}"
                    payload = {"contents": [{"parts": [{"text": prompt_text}]}]}
                    res = await client.post(url, json=payload)
                    if res.status_code == 200:
                        data = res.json()
                        reply = data["candidates"][0]["content"]["parts"][0]["text"]
                        return {
                            "reply": reply,
                            "citations": citations,
                            "provider_used": "Gemini 1.5 Flash (Live LLM Mode)"
                        }
            except Exception:
                pass

        # Grounded RAG knowledge base direct synthesis
        if matched_docs:
            primary = matched_docs[0]
            if language == "hi" or language in ["bho", "mai"]:
                reply = f"किसानमित्र कृषि सलाह:\n{primary['content']}\n\n(स्रोत: {primary['organization']})"
            else:
                reply = f"KishanMitra Agronomic Advisory:\n{primary['content']}\n\n(Source: {primary['organization']})"
        else:
            if language == "hi" or language in ["bho", "mai"]:
                reply = "नमस्ते! किसानमित्र में आपका स्वागत है। आप अपनी फसल, कीट नियंत्रण, मिट्टी की जांच, खाद की मात्रा, या मौसम संबंधी कोई भी प्रश्न पूछ सकते हैं।"
            else:
                reply = "Hello! Welcome to KishanMitra. You can ask any question regarding your crops, pest control, soil testing, fertilizer application schedule, or weather advisories."

        return {
            "reply": reply,
            "citations": citations,
            "provider_used": "KishanMitra Agronomic Knowledge Engine (RAG - Verified ICAR/KVK Base)"
        }

rag_knowledge_engine = AgronomicRAGRetriever()
