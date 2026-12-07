/**
 * KishanMitra — Human-Friendly AI Results & Explanation Formatting Layer
 * Pure JavaScript (ES Module, zero React dependency) for reuse across all 50 modules and automated unit testing.
 *
 * Strict Scientific & Safety Principles:
 * 1. Never fabricate confidence percentages, sources, or scientific certainty.
 * 2. Never alter numerical values, units, or scientific meaning across Hindi/English/Hinglish.
 * 3. Never present weak predictions (<70%) or algorithmic leaf scans as confirmed diagnoses.
 * 4. Always distinguish Actual Observations, AI Predictions, Algorithmic Estimates, Agronomic Baselines, Simulations, and Cached Data.
 * 5. Never expose raw JSON or unhandled technical stack traces as the primary farmer-facing result.
 */

export function normalizeLang(lang) {
  if (!lang) return 'en';
  const l = String(lang).toLowerCase();
  if (l === 'hinglish') return 'hinglish';
  if (l === 'hi' || l === 'mai' || l === 'bho') return 'hi';
  return 'en';
}

export function pickText(lang, en, hi, hinglish) {
  const mode = normalizeLang(lang);
  if (mode === 'hi') return hi || en;
  if (mode === 'hinglish') return hinglish || hi || en;
  return en;
}

export function formatNumber(val, decimals = 1) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return null;
  const num = Number(val);
  return Number.isInteger(num) ? String(num) : num.toFixed(decimals);
}

export function formatINR(val) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return 'Not available';
  const num = Math.round(Number(val));
  return `₹${num.toLocaleString('en-IN')}`;
}

export function formatTimestamp(ts) {
  if (!ts) return null;
  try {
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return String(ts);
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(ts);
  }
}

/**
 * Farmer-friendly vocabulary dictionary preserving scientific terms in brackets.
 */
export const FARMER_TERMS = {
  ndvi: {
    en: 'Field Crop Greenness & Health Indicator (NDVI)',
    hi: 'खेत में फसल की हरियाली और स्वास्थ्य का संकेत (NDVI)',
    hinglish: 'Khet mein fasal ki hariyali aur swasthya ka sanket (NDVI)',
  },
  evi: {
    en: 'Dense Canopy Growth Indicator (EVI)',
    hi: 'घनी फसल की बढ़वार का संकेत (EVI)',
    hinglish: 'Ghani fasal ki badhwar ka sanket (EVI)',
  },
  ndwi: {
    en: 'Crop Moisture & Water Content Indicator (NDWI)',
    hi: 'फसल में पानी और नमी का संकेत (NDWI)',
    hinglish: 'Fasal mein paani aur nami ka sanket (NDWI)',
  },
  soil_ph: {
    en: 'Soil Acidity or Alkalinity (Soil pH)',
    hi: 'मिट्टी अम्लीय है या क्षारीय (Soil pH)',
    hinglish: 'Mitti amliya hai ya kshariya (Soil pH)',
  },
  ec: {
    en: 'Soil Salt / Salinity Level (EC)',
    hi: 'मिट्टी में नमक या खारेपन का स्तर (EC)',
    hinglish: 'Mitti mein namak/kharepan ka star (EC)',
  },
  organic_carbon: {
    en: 'Natural Soil Fertility Strength (Organic Carbon)',
    hi: 'मिट्टी की प्राकृतिक उपजाऊ ताकत (Organic Carbon)',
    hinglish: 'Mitti ki prakritik upjau taqat (Organic Carbon)',
  },
  yield_prediction: {
    en: 'Estimated Crop Production (Yield Prediction)',
    hi: 'अनुमानित फसल उत्पादन (Yield Prediction)',
    hinglish: 'Anumanit fasal utpadan (Yield Prediction)',
  },
  irrigation_deficit: {
    en: 'Estimated Water Your Crop May Need Now (Irrigation Deficit)',
    hi: 'फसल को अभी कितने पानी की जरूरत हो सकती है (Irrigation Deficit)',
    hinglish: 'Fasal ko abhi kitne paani ki zaroorat ho sakti hai (Irrigation Deficit)',
  },
  confidence: {
    en: 'Confidence Level in AI Estimate (Model Confidence)',
    hi: 'AI के अनुमान पर भरोसे का स्तर (Model Confidence)',
    hinglish: 'AI ke anuman par bharose ka star (Model Confidence)',
  },
};

export const EVIDENCE_TYPES = {
  ACTUAL_OBSERVATION: {
    en: 'Actual Observation',
    hi: 'वास्तविक प्रेक्षण (Actual Observation)',
    hinglish: 'Asli Field Observation (Actual)',
    tone: 'emerald',
  },
  AI_PREDICTION: {
    en: 'AI Model Prediction',
    hi: 'AI मॉडल अनुमान (AI Prediction)',
    hinglish: 'AI Model Anuman (Prediction)',
    tone: 'indigo',
  },
  ALGORITHMIC_ESTIMATE: {
    en: 'Algorithmic Estimate (Not Confirmed Lab Test)',
    hi: 'एल्गोरिथमिक अनुमान (प्रयोगशाला पुष्टि आवश्यक)',
    hinglish: 'Algorithmic Anuman (Expert pushti zaroori)',
    tone: 'amber',
  },
  AGRONOMIC_BASELINE: {
    en: 'Agronomic Baseline Calculation',
    hi: 'कृषि वैज्ञानिक मानक गणना (Agronomic Baseline)',
    hinglish: 'Krishi Vaigyanik Baseline Ganana',
    tone: 'teal',
  },
  SIMULATION: {
    en: 'Simulated Scenario (Not Real Field Measurement)',
    hi: 'सिमुलेशन अनुमान (यह वास्तविक खेत का माप नहीं है)',
    hinglish: 'Simulation Scenario (Asli khet ka maap nahi hai)',
    tone: 'purple',
  },
  CACHED_DATA: {
    en: 'Cached Official Benchmark (Not Live Feed)',
    hi: 'सहेजा गया आधिकारिक डेटा (लाइव अपडेट नहीं)',
    hinglish: 'Cached Official Data (Live feed abhi upalabdh nahi)',
    tone: 'amber',
  },
  UNAVAILABLE: {
    en: 'Service / Model Unavailable',
    hi: 'AI सेवा अभी उपलब्ध नहीं है',
    hinglish: 'AI seva abhi upalabdh nahi hai',
    tone: 'rose',
  },
};

/**
 * Safely normalizes confidence ONLY when a genuine finite number is provided.
 * Never invents a percentage.
 */
export function buildConfidenceMeta(rawConfidence, lang = 'en') {
  if (rawConfidence === null || rawConfidence === undefined || Number.isNaN(Number(rawConfidence))) {
    return null;
  }
  let pct = Number(rawConfidence);
  if (pct <= 1.0 && pct >= 0.0) pct = pct * 100;
  pct = Math.max(0, Math.min(100, Math.round(pct * 10) / 10));

  let level = 'Moderate';
  let note = pickText(
    lang,
    'Moderate confidence — verify with field inspection before taking major action.',
    'मध्यम भरोसा — बड़ा कदम उठाने से पहले खेत में प्रत्यक्ष जांच अवश्य करें।',
    'Madhyam bharosa — bada kadam uthane se pehle khet mein check zaroor karein.'
  );

  if (pct >= 85) {
    level = 'High';
    note = pickText(
      lang,
      'Higher estimate confidence based on provided inputs, but field confirmation is still good practice.',
      'दिए गए विवरण के आधार पर उच्च भरोसे का स्तर, फिर भी खेत की जांच करना सुरक्षित रहता है।',
      'Diye gaye inputs par achha bharosa hai, phir bhi khet mein check karna surakshit hai.'
    );
  } else if (pct < 70) {
    level = 'Low';
    note = pickText(
      lang,
      'Low confidence — treat strictly as an early possibility and consult a local KVK or agronomist.',
      'कम भरोसा — इसे केवल प्रारंभिक संभावना मानें और नजदीकी KVK या कृषि विशेषज्ञ से सलाह लें।',
      'Kam bharosa — ise sirf sambhavna maanein aur nazdeeki KVK ya expert se salah lein.'
    );
  }

  return {
    percent: pct,
    level,
    label: FARMER_TERMS.confidence[normalizeLang(lang)],
    note,
  };
}

/**
 * Graceful error / unavailable model formatter — never exposes raw JSON or stack traces.
 */
export function formatErrorExplanation(errorMessage, moduleName, lang = 'en') {
  return {
    title: pickText(
      lang,
      `${moduleName}: Unable to complete analysis right now`,
      `${moduleName}: अभी विश्लेषण पूरा नहीं हो सका`,
      `${moduleName}: Abhi vishleshan poora nahi ho saka`
    ),
    evidenceType: 'UNAVAILABLE',
    riskLevel: null,
    simpleExplanation: pickText(
      lang,
      'The AI service or required data source did not respond with a valid result. No fake or guessed recommendation has been generated.',
      'AI सेवा या आवश्यक डेटा स्रोत से सही उत्तर नहीं मिला। सुरक्षा के लिए कोई अनुमानित या नकली सलाह नहीं बनाई गई है।',
      'AI seva ya data source se sahi jawab nahi mila. Suraksha ke liye koi nakli salah nahi dikhayi gayi hai.'
    ),
    recommendedActions: [
      pickText(
        lang,
        'Check your internet connection and verify all required form inputs (crop, numbers, units).',
        'अपना इंटरनेट कनेक्शन और फॉर्म में भरी गई सभी जानकारी (फसल, संख्या, इकाई) जांचें।',
        'Apna internet aur form ki sabhi jankari check karke dobara koshish karein.'
      ),
      pickText(
        lang,
        'Try again in a moment, or contact your local Krishi Vigyan Kendra (KVK) for urgent field decisions.',
        'थोड़ी देर बाद पुनः प्रयास करें, या जरूरी खेती के फैसले के लिए नजदीकी कृषि विज्ञान केंद्र (KVK) से संपर्क करें।',
        'Thodi der baad retry karein, ya zaroori faisle ke liye nazdeeki KVK se sampark karein.'
      ),
    ],
    whyRecommended: pickText(
      lang,
      'KishanMitra never replaces a failed AI calculation with a made-up result so your crop and budget stay safe.',
      'किसानमित्र कभी भी विफल AI गणना की जगह मनगढ़ंत उत्तर नहीं दिखाता ताकि आपकी फसल और लागत सुरक्षित रहे।',
      'KishanMitra fail hone par kabhi galat ya banawati result nahi dikhata.'
    ),
    confidence: null,
    limitations: pickText(
      lang,
      'Service temporarily unavailable or input validation failed.',
      'सेवा अस्थायी रूप से अनुपलब्ध है या दर्ज विवरण अधूरा है।',
      'Seva abhi upalabdh nahi hai ya input adhura hai.'
    ),
    dataSource: 'KishanMitra Safety Guard',
    lastUpdated: formatTimestamp(new Date().toISOString()),
    metrics: [],
    technicalDetails: { module: moduleName, error_summary: String(errorMessage || 'Unknown error').slice(0, 240) },
  };
}

/**
 * 1. Disease Detection (Module 3) — NEVER states a disease is confirmed; always states possibility & algorithmic basis.
 */
export function formatDiseaseResult(raw, crop, lang = 'en') {
  if (!raw || !raw.top_prediction) {
    return formatErrorExplanation('Missing disease prediction payload', 'Crop Disease Screening', lang);
  }
  const top = raw.top_prediction;
  const diseaseName = top.disease_name || 'Unidentified Foliar Stress';
  const isHealthy = diseaseName.toLowerCase().includes('healthy');
  const severity = top.severity_level || (isHealthy ? 'Healthy' : 'Mild');
  const affectedPct = formatNumber(raw.affected_area_percentage, 1);
  const conf = buildConfidenceMeta(top.confidence, lang);

  let riskLevel = 'Low';
  if (!isHealthy) {
    const sevLow = severity.toLowerCase();
    if (sevLow.includes('severe') || sevLow.includes('critical')) riskLevel = 'High';
    else if (sevLow.includes('moderate')) riskLevel = 'Moderate';
    else riskLevel = 'Low';
  }

  const actions = [];
  if (isHealthy) {
    actions.push(
      pickText(
        lang,
        'No chemical spray is needed right now. Continue weekly scouting of 4–5 plants across your field.',
        'अभी किसी रासायनिक छिड़काव की जरूरत नहीं है। हर सप्ताह खेत के 4–5 पौधों की सामान्य जांच करते रहें।',
        'Abhi kisi chemical spray ki zaroorat nahi hai. Har hafte 4–5 paudhon ki jaanch karte rahein.'
      )
    );
  } else {
    actions.push(
      pickText(
        lang,
        'Inspect 5–10 additional plants across the field (including the underside of leaves) to verify how widespread the spots are.',
        'खेत में 5–10 अन्य पौधों (पत्तियों के निचले हिस्से सहित) की जांच करें कि धब्बे कितने हिस्से में फैले हैं।',
        'Khet mein 5–10 aur paudhon ki pattiyan (neeche se bhi) check karein ki rog kitna faila hai.'
      )
    );
    if (Array.isArray(top.treatment_organic) && top.treatment_organic.length > 0) {
      actions.push(
        pickText(
          lang,
          `Prefer safe organic/preventive care first: ${top.treatment_organic[0]}.`,
          `पहले सुरक्षित जैविक/रोकथाम उपाय अपनाएं: ${top.treatment_organic[0]}।`,
          `Pehle surakshit organic upay apnayein: ${top.treatment_organic[0]}.`
        )
      );
    }
    if (Array.isArray(top.treatment_chemical) && top.treatment_chemical.length > 0) {
      actions.push(
        pickText(
          lang,
          `If spread exceeds 10–15% of plants, confirm with a local KVK/agronomist before using CIBRC-listed option: ${top.treatment_chemical[0]} (follow product label dosage strictly).`,
          `यदि 10–15% से अधिक पौधे प्रभावित हैं, तो नजदीकी KVK/कृषि विशेषज्ञ से पुष्टि के बाद ही CIBRC अनुमोदित विकल्प का उपयोग करें: ${top.treatment_chemical[0]} (दवा के लेबल पर लिखी मात्रा का पालन करें)।`,
          `Agar 10–15% se zyada paudhe prabhavit hain, toh KVK expert se confirm karke hi CIBRC dawa lagayein: ${top.treatment_chemical[0]}.`
        )
      );
    }
  }

  const symptomsText = Array.isArray(top.symptoms) && top.symptoms.length > 0 ? top.symptoms.slice(0, 2).join('; ') : null;

  return {
    title: isHealthy
      ? pickText(
          lang,
          `${raw.crop || crop}: Leaves appear healthy`,
          `${raw.crop || crop}: पत्तियां सामान्य व स्वस्थ दिखाई दे रही हैं`,
          `${raw.crop || crop}: Pattiyan swasth dikh rahi hain`
        )
      : pickText(
          lang,
          `Possible ${diseaseName} detected in ${raw.crop || crop}`,
          `${raw.crop || crop} में संभावित रोग संकेत: ${diseaseName}`,
          `${raw.crop || crop} mein sambhavit rog sanket: ${diseaseName}`
        ),
    evidenceType: 'ALGORITHMIC_ESTIMATE',
    riskLevel,
    metrics: [
      { label: pickText(lang, 'Crop', 'फसल', 'Fasal'), value: raw.crop || crop || 'Crop' },
      { label: pickText(lang, 'Estimated Severity', 'अनुमानित गंभीरता', 'Severity'), value: severity },
      ...(affectedPct !== null
        ? [{ label: pickText(lang, 'Visible Leaf Area Affected', 'प्रभावित पत्ती क्षेत्र', 'Affected Leaf Area'), value: `${affectedPct}%` }]
        : []),
    ],
    simpleExplanation: isHealthy
      ? pickText(
          lang,
          'Color analysis of the leaf did not find strong browning or disease lesion patterns. Routine crop care is sufficient.',
          'पत्ती के रंग और बनावट की जांच में किसी गंभीर धब्बे या झुलसा रोग का स्पष्ट संकेत नहीं मिला। सामान्य देखभाल जारी रखें।',
          'Patti ke rang ki jaanch mein koi gambhir rog sanket nahi mila. Samanya dekhbhal jari rakhein.'
        )
      : pickText(
          lang,
          `Our algorithmic leaf-color and symptom check indicates a possibility of ${diseaseName} (${severity} level${affectedPct ? `, ~${affectedPct}% leaf area affected` : ''}). This is an early screening indication, not a confirmed laboratory diagnosis.`,
          `पत्ती के रंग व लक्षणों के एल्गोरिथमिक विश्लेषण में ${diseaseName} की संभावना दिख रही है (${severity} स्तर${affectedPct ? `, लगभग ${affectedPct}% पत्ती हिस्सा प्रभावित` : ''})। यह केवल प्रारंभिक जांच संकेत है, प्रयोगशाला पुष्टि नहीं।`,
          `Patti ke rang aur lakshan analysis mein ${diseaseName} ki sambhavna hai (${severity}${affectedPct ? `, lagbhag ${affectedPct}% hissa prabhavit` : ''}). Yeh shuruati sanket hai, pakki lab pushti nahi.`
        ),
    recommendedActions: actions,
    whyRecommended: pickText(
      lang,
      `Based on leaf greenness vs. brown/necrotic spot ratio (ExG colorimetric check)${symptomsText ? ` and matched field signs: ${symptomsText}` : ''}.`,
      `पत्ती की हरियाली और भूरे/जले धब्बों के अनुपात (ExG कलरमेट्रिक जांच)${symptomsText ? ` तथा लक्षणों (${symptomsText})` : ''} के आधार पर यह सुझाव दिया गया है।`,
      `Patti ki hariyali aur bhoore dhabbo ke anupat (ExG check)${symptomsText ? ` aur lakshan (${symptomsText})` : ''} ke aadhar par.`
    ),
    confidence: conf,
    limitations: pickText(
      lang,
      `Uses algorithmic colorimetric & symptom matching (not a trained deep-learning neural network). Image quality: ${raw.image_quality || 'Standard'}. Lighting glare, blur, or missing soil/weather context can affect accuracy. Never spray chemicals without checking product label and consulting KVK for severe outbreaks.`,
      `यह प्रणाली एल्गोरिथमिक रंग व लक्षण मिलान का उपयोग करती है (प्रशिक्षित न्यूरल नेटवर्क नहीं)। फोटो गुणवत्ता: ${raw.image_quality || 'सामान्य'}। धुंधली फोटो, तेज धूप की चमक, या मिट्टी/मौसम जानकारी के अभाव से सटीकता बदल सकती है। गंभीर स्थिति में KVK विशेषज्ञ से पुष्टि अवश्य करें।`,
      `Yeh algorithmic color + symptom check hai (trained neural network nahi). Photo quality: ${raw.image_quality || 'Standard'}. Roshni ya dhundhle photo se asar pad sakta hai; spray se pehle KVK ya dawa label zaroor dekhein.`
    ),
    dataSource: `ICAR-IARI & CIBRC Pathology Reference (${raw.source_model || 'Algorithmic Colorimetric Engine'})`,
    lastUpdated: formatTimestamp(raw.timestamp),
    technicalDetails: raw,
  };
}

/**
 * 2. Disease Severity (Module 4)
 */
export function formatSeverityResult(raw, crop, lang = 'en') {
  if (!raw || raw.affected_area_percentage === undefined) {
    return formatErrorExplanation('Missing severity output', 'Disease Severity Analysis', lang);
  }
  const aff = formatNumber(raw.affected_area_percentage, 1);
  const hlth = formatNumber(raw.healthy_area_percentage, 1);
  const grade = raw.severity_grade || 'Moderate';
  const riskLevel = grade.toLowerCase().includes('severe')
    ? 'High'
    : grade.toLowerCase().includes('moderate')
    ? 'Moderate'
    : 'Low';

  return {
    title: pickText(
      lang,
      `Estimated Leaf Damage: ${aff}% (${grade})`,
      `पत्ती पर अनुमानित नुकसान: ${aff}% (${grade} स्तर)`,
      `Patti par anumanit nuksan: ${aff}% (${grade})`
    ),
    evidenceType: 'ALGORITHMIC_ESTIMATE',
    riskLevel,
    metrics: [
      { label: pickText(lang, 'Affected Leaf Area', 'प्रभावित हिस्सा', 'Affected Area'), value: `${aff}%` },
      { label: pickText(lang, 'Healthy Green Area', 'स्वस्थ हरा हिस्सा', 'Healthy Area'), value: `${hlth}%` },
      { label: pickText(lang, 'Severity Grade', 'गंभीरता स्तर', 'Severity Grade'), value: grade },
    ],
    simpleExplanation: pickText(
      lang,
      `About ${aff}% of the visible leaf shows yellowing or brown spots, while ${hlth}% remains healthy green tissue.`,
      `दिखाई देने वाली पत्ती के लगभग ${aff}% हिस्से पर पीलापन या भूरे धब्बे हैं, जबकि ${hlth}% हिस्सा अभी स्वस्थ हरा है।`,
      `Patti ke lagbhag ${aff}% hisse par dhabbe/peelapan hai, aur ${hlth}% hissa abhi hara aur swasth hai.`
    ),
    recommendedActions: [
      pickText(
        lang,
        'Take photos of 3–4 more leaves from different corners of the plot to track whether the percentage rises over the next 3 days.',
        'अगले 3 दिनों में खेत के अलग-अलग कोनों से 3–4 और पत्तियों की फोटो लेकर देखें कि नुकसान बढ़ रहा है या नहीं।',
        'Agle 3 din mein khet ke alag hisson se 3–4 aur pattiyan check karein ki nuksan badh raha hai ya nahi.'
      ),
      pickText(
        lang,
        'If affected leaf area exceeds 20%, seek immediate agronomy advice from your local KVK.',
        'यदि प्रभावित हिस्सा 20% से अधिक हो जाए, तो तुरंत नजदीकी KVK विशेषज्ञ से सलाह लें।',
        'Agar affected area 20% se zyada ho toh turant KVK expert se salah lein.'
      ),
    ],
    whyRecommended: pickText(
      lang,
      'Calculated using the Excess Green chromatic ratio (ExG = 2G - R - B) comparing healthy green pixels against discolored/necrotic pixels.',
      'स्वस्थ हरे पिक्सल और पीले/भूरे पिक्सल की तुलना करने वाले Excess Green (ExG) रंग-अनुपात से यह प्रतिशत निकाला गया है।',
      'Healthy hare pixels aur peele/bhoore pixels ke ExG color ratio se yeh percentage nikala gaya hai.'
    ),
    confidence: buildConfidenceMeta(raw.confidence, lang),
    limitations: pickText(
      lang,
      `Heuristic RGB segmentation (not a deep U-Net model). Soil background, shadows, or dry leaves in frame can shift the estimate${Array.isArray(raw.uncertainty_interval) ? ` (uncertainty range: ${raw.uncertainty_interval[0]}%–${raw.uncertainty_interval[1]}%)` : ''}.`,
      `यह ह्यूरिस्टिक रंग-विभाजन गणना है। फोटो में मिट्टी, परछाई या सूखे पत्ते होने पर प्रतिशत थोड़ा बदल सकता है${Array.isArray(raw.uncertainty_interval) ? ` (अनिश्चितता सीमा: ${raw.uncertainty_interval[0]}%–${raw.uncertainty_interval[1]}%)` : ''}।`,
      `Photo mein mitti ya chhaya hone par estimate thoda badal sakta hai${Array.isArray(raw.uncertainty_interval) ? ` (range: ${raw.uncertainty_interval[0]}%–${raw.uncertainty_interval[1]}%)` : ''}.`
    ),
    dataSource: 'KishanMitra ExG Colorimetric Analyzer (v1.4)',
    lastUpdated: formatTimestamp(new Date().toISOString()),
    technicalDetails: raw,
  };
}

/**
 * 3. Pest Detection (Module 5)
 */
export function formatPestResult(raw, crop, lang = 'en') {
  if (!raw || !raw.pest_name) {
    return formatErrorExplanation('Missing pest detection payload', 'Pest Identification', lang);
  }
  const risk = raw.risk_level || 'Moderate';
  const actions = [];
  if (Array.isArray(raw.organic_control) && raw.organic_control.length > 0) {
    actions.push(
      pickText(
        lang,
        `Start with low-cost organic/IPM measures: ${raw.organic_control[0]}.`,
        `पहले सुरक्षित जैविक (IPM) उपाय करें: ${raw.organic_control[0]}।`,
        `Pehle organic/IPM upay karein: ${raw.organic_control[0]}.`
      )
    );
  }
  if (Array.isArray(raw.recommended_control) && raw.recommended_control.length > 0) {
    actions.push(
      pickText(
        lang,
        `Only if pest count crosses Economic Threshold Level (ETL), consult local expert before using: ${raw.recommended_control[0]}.`,
        `यदि कीट संख्या आर्थिक क्षति स्तर (ETL) से अधिक हो, तभी विशेषज्ञ की पुष्टि से उपयोग करें: ${raw.recommended_control[0]}।`,
        `Sirf jab keet sankhya ETL se zyada ho, tabhi expert salah se istemal karein: ${raw.recommended_control[0]}.`
      )
    );
  }

  return {
    title: pickText(
      lang,
      `Possible Pest: ${raw.pest_name}`,
      `संभावित कीट पहचान: ${raw.pest_name}`,
      `Sambhavit Keet: ${raw.pest_name}`
    ),
    evidenceType: 'ALGORITHMIC_ESTIMATE',
    riskLevel: risk,
    metrics: [
      { label: pickText(lang, 'Crop', 'फसल', 'Fasal'), value: crop || 'Field Crop' },
      { label: pickText(lang, 'Risk Level', 'जोखिम स्तर', 'Risk Level'), value: risk },
    ],
    simpleExplanation: pickText(
      lang,
      `Reported symptoms match ${raw.pest_name}. Typical damage: ${raw.damage_symptoms || 'chewing/sucking injury on leaves or stems'}.`,
      `बताए गए लक्षण ${raw.pest_name} से मेल खाते हैं। संभावित नुकसान: ${raw.damage_symptoms || 'पत्तियों या तने को नुकसान'}।`,
      `Bataye gaye lakshan ${raw.pest_name} se milte hain. Nuksan: ${raw.damage_symptoms || 'pattiyon ya tane par asar'}.`
    ),
    recommendedActions: actions,
    whyRecommended: pickText(
      lang,
      'Matched against ICAR-NCIPM Integrated Pest Management (IPM) database for Indian field crops.',
      'ICAR-NCIPM एकीकृत कीट प्रबंधन (IPM) डेटाबेस और फसल के लक्षणों के मिलान पर आधारित।',
      'ICAR-NCIPM IPM database aur bataye gaye lakshan ke milan par aadharit.'
    ),
    confidence: buildConfidenceMeta(raw.confidence, lang),
    limitations: pickText(
      lang,
      'Field pest count per plant is not measured automatically. Avoid spraying during hot midday sun to protect honeybees and friendly insects.',
      'प्रति पौधा कीटों की वास्तविक गिनती शामिल नहीं है। मधुमक्खियों और मित्र कीटों की सुरक्षा के लिए तेज दोपहर में छिड़काव न करें।',
      'Per plant keet ginti shamil nahi hai. Mitra keeton ki suraksha ke liye tez dhoop mein spray na karein.'
    ),
    dataSource: 'ICAR-NCIPM & CIBRC IPM Advisory Repository',
    lastUpdated: formatTimestamp(raw.timestamp),
    technicalDetails: raw,
  };
}

/**
 * 4. Weed Identification (Module 6)
 */
export function formatWeedResult(raw, crop, lang = 'en') {
  if (!raw || !raw.weed_name) {
    return formatErrorExplanation('Missing weed detection payload', 'Weed Identification', lang);
  }
  return {
    title: pickText(
      lang,
      `Possible Weed: ${raw.weed_name} (${raw.weed_type || 'Field Weed'})`,
      `संभावित खरपतवार: ${raw.weed_name} (${raw.weed_type || 'खेत का खरपतवार'})`,
      `Sambhavit Kharpatwar: ${raw.weed_name} (${raw.weed_type || 'Weed'})`
    ),
    evidenceType: 'ALGORITHMIC_ESTIMATE',
    riskLevel: raw.density === 'Dense' ? 'High' : 'Moderate',
    metrics: [
      { label: pickText(lang, 'Weed Category', 'खरपतवार प्रकार', 'Category'), value: raw.weed_type || 'General' },
      { label: pickText(lang, 'Estimated Density', 'घनत्व', 'Density'), value: raw.density || 'Medium' },
    ],
    simpleExplanation: pickText(
      lang,
      `${raw.weed_name} competes with your ${crop || 'main crop'} for soil water, sunlight, and fertilizer nutrients.`,
      `${raw.weed_name} आपकी ${crop || 'मुख्य फसल'} के साथ पानी, धूप और खाद के पोषक तत्वों के लिए प्रतिस्पर्धा करता है।`,
      `${raw.weed_name} aapki ${crop || 'fasal'} ka paani aur khad cheen leta hai.`
    ),
    recommendedActions: Array.isArray(raw.management_advice) && raw.management_advice.length > 0
      ? raw.management_advice
      : [
          pickText(
            lang,
            'Remove weeds manually or by mechanical weeder before flowering/seed set to stop next-season spread.',
            'बीज बनने से पहले निराई-गुड़ाई या वीडर से खरपतवार निकालें ताकि अगले सीजन में फैलाव रुके।',
            'Beej banne se pehle khurpi ya weeder se kharpatwar nikal dein.'
          ),
        ],
    whyRecommended: pickText(
      lang,
      'Based on ICAR Directorate of Weed Research (DWR) crop-specific weed flora mapping.',
      'ICAR खरपतवार अनुसंधान निदेशालय (DWR) के फसल-आधारित डेटा पर आधारित।',
      'ICAR DWR crop-specific weed database par aadharit.'
    ),
    confidence: null,
    limitations: pickText(
      lang,
      'Exact plot weed coverage % is not measured. Never apply non-selective herbicides on standing crops; verify selective herbicide compatibility with your crop stage.',
      'खेत में खरपतवार का सटीक प्रतिशत शामिल नहीं है। खड़ी फसल पर गैर-चयनात्मक शाकनाशी का प्रयोग कभी न करें।',
      'Khadi fasal par non-selective herbicide kabhi na dalein; spray se pehle fasal ki avastha check karein.'
    ),
    dataSource: 'ICAR Directorate of Weed Research (DWR Jabalpur)',
    lastUpdated: formatTimestamp(raw.timestamp),
    technicalDetails: raw,
  };
}

/**
 * 5. Nutrient Deficiency (Module 7)
 */
export function formatNutrientResult(raw, crop, lang = 'en') {
  if (!raw || !raw.primary_deficiency) {
    return formatErrorExplanation('Missing nutrient deficiency payload', 'Nutrient Deficiency Check', lang);
  }
  return {
    title: pickText(
      lang,
      `Possible ${raw.primary_deficiency}`,
      `संभावित पोषक तत्व कमी: ${raw.primary_deficiency}`,
      `Sambhavit Poshak Kami: ${raw.primary_deficiency}`
    ),
    evidenceType: 'ALGORITHMIC_ESTIMATE',
    riskLevel: 'Moderate',
    metrics: [
      { label: pickText(lang, 'Crop', 'फसल', 'Fasal'), value: crop || 'Crop' },
      ...(raw.foliar_spray_recommendation
        ? [{ label: pickText(lang, 'Suggested Foliar Support', 'पर्णीय छिड़काव विकल्प', 'Foliar Option'), value: raw.foliar_spray_recommendation }]
        : []),
    ],
    simpleExplanation: pickText(
      lang,
      `Observed leaf pattern suggests possible ${raw.primary_deficiency}: ${raw.deficiency_symptoms || 'leaf discoloration or stunted growth'}.`,
      `पत्तियों के लक्षणों के अनुसार ${raw.primary_deficiency} की संभावना है: ${raw.deficiency_symptoms || 'पत्ती का पीलापन या धीमी बढ़वार'}।`,
      `Pattiyon ke lakshan se ${raw.primary_deficiency} ki sambhavna hai: ${raw.deficiency_symptoms || 'peelapan ya kam badhwar'}.`
    ),
    recommendedActions: [
      ...(Array.isArray(raw.corrective_action) ? raw.corrective_action : []),
      pickText(
        lang,
        'Confirm against your Soil Health Card before applying heavy soil doses; irrigate lightly after top-dressing.',
        'ज्यादा खाद डालने से पहले अपने मृदा स्वास्थ्य कार्ड (Soil Health Card) से मिलान करें और हल्की सिंचाई दें।',
        'Zyada khad dalne se pehle Soil Health Card check karein aur halki sinchai karein.'
      ),
    ],
    whyRecommended: pickText(
      lang,
      'Based on standard ICAR-IISS leaf chlorosis position (older lower leaves vs. young upper leaves) and vein patterns.',
      'ICAR-IISS मानकों के अनुसार निचली पुरानी पत्तियों बनाम ऊपरी नई पत्तियों के रंग व शिराओं के आधार पर।',
      'ICAR-IISS leaf color aur neeche/upar ki pattiyon ke pattern par aadharit.'
    ),
    confidence: buildConfidenceMeta(raw.confidence, lang),
    limitations: pickText(
      lang,
      'Waterlogging, root rot, or soil salinity can mimic nutrient deficiency symptoms. Verify soil pH and moisture before fertilizing.',
      'जलभराव, जड़ सड़न या मिट्टी का खारापन भी पोषक कमी जैसे लक्षण दिखा सकता है। खाद डालने से पहले खेत की नमी व pH जांचें।',
      'Jalbharav ya jad sadan bhi poshak kami jaisa dikh sakta hai. Khad se pehle nami aur pH check karein.'
    ),
    dataSource: 'ICAR-IISS Soil & Plant Nutrition Standards',
    lastUpdated: formatTimestamp(new Date().toISOString()),
    technicalDetails: raw,
  };
}

/**
 * 6. Crop Recommendation (Module 8)
 */
export function formatCropRecommendationResult(raw, inputs = {}, lang = 'en') {
  const crops = raw?.recommended_crops;
  if (!Array.isArray(crops) || crops.length === 0) {
    return formatErrorExplanation('No recommended crops returned', 'Crop Recommendation', lang);
  }
  const top = crops[0];
  const topNames = crops.slice(0, 3).map((c) => c.crop_name).join(', ');
  const scorePct = top.suitability_score !== undefined ? Math.round(Number(top.suitability_score) * 100) : null;

  return {
    title: pickText(
      lang,
      `Most Suitable Crops for Your Field: ${topNames}`,
      `आपके खेत के लिए सबसे उपयुक्त फसलें: ${topNames}`,
      `Aapke khet ke liye sabse upyukt faslein: ${topNames}`
    ),
    evidenceType: 'AI_PREDICTION',
    riskLevel: null,
    metrics: [
      { label: pickText(lang, 'Top Match', 'प्रमुख फसल', 'Top Crop'), value: top.crop_name },
      { label: pickText(lang, 'Season', 'सीजन', 'Season'), value: top.season || 'Kharif/Rabi' },
      { label: pickText(lang, 'Water Need', 'पानी की जरूरत', 'Water Need'), value: top.water_requirement || 'Medium' },
      ...(top.potential_yield_quintals_per_acre
        ? [{ label: pickText(lang, 'Typical Yield', 'अनुमानित उपज', 'Typical Yield'), value: `${top.potential_yield_quintals_per_acre} Qtl/Acre` }]
        : []),
    ],
    simpleExplanation: pickText(
      lang,
      `Based on your soil nutrients (N-P-K), ${FARMER_TERMS.soil_ph.en} (${inputs.soil_ph ?? 'given'}), temperature, humidity, and rainfall, ${top.crop_name} aligns best with your field profile.`,
      `आपकी मिट्टी के पोषक तत्व (N-P-K), ${FARMER_TERMS.soil_ph.hi} (${inputs.soil_ph ?? 'दर्ज'}), तापमान और वर्षा के आधार पर ${top.crop_name} आपके खेत के लिए सबसे अनुकूल है।`,
      `Aapki mitti ke NPK, pH (${inputs.soil_ph ?? 'given'}) aur mausam ke hisab se ${top.crop_name} sabse behtar hai.`
    ),
    recommendedActions: [
      pickText(
        lang,
        `Check local certified seed availability and prevailing mandi price for ${top.crop_name} before finalizing sowing.`,
        `बुवाई तय करने से पहले अपने क्षेत्र में ${top.crop_name} के प्रमाणित बीज और नजदीकी मंडी भाव की पुष्टि करें।`,
        `Buwai se pehle ${top.crop_name} ke certified beej aur mandi bhav zaroor check karein.`
      ),
      pickText(
        lang,
        `Confirm irrigation availability matches "${top.water_requirement || 'crop requirement'}" for the full season.`,
        `सुनिश्चित करें कि पूरे सीजन के लिए सिंचाई व्यवस्था "${top.water_requirement || 'फसल की आवश्यकता'}" के अनुरूप है।`,
        `Ensure karein ki poore season ke liye sinchai upalabdh ho.`
      ),
    ],
    whyRecommended: Array.isArray(top.reasons) && top.reasons.length > 0
      ? top.reasons.join('. ')
      : pickText(
          lang,
          'Predicted by the promoted Random Forest model (94.0% holdout test accuracy across 25 crops) matching NPK, pH, temperature, humidity, and rainfall.',
          'प्रशिक्षित Random Forest AI मॉडल (94.0% होल्डआउट सटीकता) द्वारा मिट्टी NPK, pH, तापमान, नमी और वर्षा के आधार पर चुना गया।',
          'Promoted Random Forest AI model (94.0% test accuracy) dwara NPK, pH aur mausam ke aadhar par.'
        ),
    confidence: scorePct !== null ? buildConfidenceMeta(scorePct, lang) : null,
    limitations: pickText(
      lang,
      'Does not automatically account for local market demand shifts, seed supply, or sudden pest outbreaks in your district.',
      'इसमें स्थानीय मंडी मांग में अचानक बदलाव, बीज उपलब्धता या अचानक कीट प्रकोप शामिल नहीं हैं।',
      'Local market demand, beej uplabdhata ya achanak keet prakop isme shamil nahi hain.'
    ),
    dataSource: `KishanMitra ${raw.model_version || 'RandomForestClassifier v2.1'} (GODL / ICAR Agro-Ecological Data)`,
    lastUpdated: formatTimestamp(raw.timestamp),
    technicalDetails: raw,
  };
}

/**
 * 7. Soil Health Interpretation (Module 9)
 */
export function formatSoilHealthResult(raw, lang = 'en') {
  if (!raw) {
    return formatErrorExplanation('Missing soil report data', 'Soil Health Analysis', lang);
  }
  const ph = Number(raw.soil_ph ?? raw.ph);
  let phMeaning = pickText(lang, 'Neutral (ideal for most crops)', 'उदासीन / संतुलित (अधिकांश फसलों के लिए उत्तम)', 'Neutral / Santulit (sabse achha)');
  if (!Number.isNaN(ph)) {
    if (ph < 6.0) phMeaning = pickText(lang, 'Acidic soil (lime amendment may help)', 'अम्लीय मिट्टी (चूना मिलाना लाभकारी हो सकता है)', 'Amliya mitti (chuna upyogi ho sakta hai)');
    else if (ph > 8.2) phMeaning = pickText(lang, 'Alkaline/Sodic soil (gypsum & organic matter help)', 'क्षारीय मिट्टी (जिप्सम व गोबर खाद लाभकारी)', 'Kshariya mitti (gypsum aur gobar khad laabhkari)');
  }

  return {
    title: pickText(
      lang,
      `Soil Health Rating: ${raw.fertility_rating || 'Evaluated'}${raw.health_index_score !== undefined ? ` (${raw.health_index_score}/100)` : ''}`,
      `मिट्टी स्वास्थ्य स्थिति: ${raw.fertility_rating || 'आकलित'}${raw.health_index_score !== undefined ? ` (${raw.health_index_score}/100)` : ''}`,
      `Mitti Swasthya Rating: ${raw.fertility_rating || 'Evaluated'}${raw.health_index_score !== undefined ? ` (${raw.health_index_score}/100)` : ''}`
    ),
    evidenceType: 'ACTUAL_OBSERVATION',
    riskLevel: raw.fertility_rating === 'Low' ? 'High' : raw.fertility_rating === 'Medium' ? 'Moderate' : 'Low',
    metrics: [
      ...(raw.soil_ph !== undefined ? [{ label: FARMER_TERMS.soil_ph[normalizeLang(lang)], value: `${raw.soil_ph} (${phMeaning})` }] : []),
      ...(raw.nitrogen_kg_ha !== undefined ? [{ label: pickText(lang, 'Nitrogen (N)', 'नाइट्रोजन (N)', 'Nitrogen (N)'), value: `${raw.nitrogen_kg_ha} kg/ha` }] : []),
      ...(raw.phosphorus_kg_ha !== undefined ? [{ label: pickText(lang, 'Phosphorus (P)', 'फॉस्फोरस (P)', 'Phosphorus (P)'), value: `${raw.phosphorus_kg_ha} kg/ha` }] : []),
      ...(raw.potassium_kg_ha !== undefined ? [{ label: pickText(lang, 'Potassium (K)', 'पोटाश (K)', 'Potassium (K)'), value: `${raw.potassium_kg_ha} kg/ha` }] : []),
      ...(raw.organic_carbon_percent !== undefined ? [{ label: FARMER_TERMS.organic_carbon[normalizeLang(lang)], value: `${raw.organic_carbon_percent}%` }] : []),
      ...(raw.electrical_conductivity !== undefined ? [{ label: FARMER_TERMS.ec[normalizeLang(lang)], value: `${raw.electrical_conductivity} dS/m` }] : []),
    ],
    simpleExplanation: pickText(
      lang,
      `Your soil pH is ${raw.soil_ph ?? 'N/A'} (${phMeaning}). Nitrogen drives leafy growth, Phosphorus strengthens roots, Potassium improves disease/drought resistance, and Organic Carbon builds long-term fertility.`,
      `आपकी मिट्टी का pH ${raw.soil_ph ?? 'उपलब्ध नहीं'} है (${phMeaning})। नाइट्रोजन पत्तियों की बढ़वार, फॉस्फोरस जड़ों की मजबूती, पोटाश रोग-प्रतिरोधक क्षमता और ऑर्गेनिक कार्बन मिट्टी की उपजाऊ शक्ति बढ़ाता है।`,
      `Aapki mitti ka pH ${raw.soil_ph ?? 'N/A'} hai (${phMeaning}). Nitrogen hariyali, Phosphorus jadon aur Potassium rog-rodhak taqat ke liye zaroori hai.`
    ),
    recommendedActions: Array.isArray(raw.recommendations) && raw.recommendations.length > 0
      ? raw.recommendations
      : [
          pickText(
            lang,
            'Use these Soil Health Card readings inside the Fertilizer Advisor to avoid over-buying Urea or DAP.',
            'अतिरिक्त यूरिया या डीएपी पर खर्च बचाने के लिए इन मानों का उपयोग खाद सलाहकार में करें।',
            'Zyada Urea/DAP kharch bachane ke liye in readings ko Fertilizer Advisor mein use karein.'
          ),
        ],
    whyRecommended: pickText(
      lang,
      'Interpreted using Government of India Soil Health Card (SHC) fertility thresholds (ICAR-IISS).',
      'भारत सरकार के मृदा स्वास्थ्य कार्ड (SHC / ICAR-IISS) मानकों के आधार पर।',
      'Govt of India Soil Health Card (SHC) thresholds ke aadhar par.'
    ),
    confidence: null,
    limitations: pickText(
      lang,
      'Soil test accuracy depends on collecting representative samples (15 cm depth) from 6–8 spots across the plot before fertilizer application.',
      'मिट्टी जांच की सटीकता खेत के 6–8 स्थानों से सही गहराई (15 सेमी) पर लिए गए नमूनों पर निर्भर करती है।',
      'Sahi natije ke liye khet ke 6–8 hisson se 15 cm gehrai se mitti ka namuna lena zaroori hai.'
    ),
    dataSource: 'Farmer Soil Health Card / ICAR-IISS Standards',
    lastUpdated: formatTimestamp(raw.created_at || raw.sample_date),
    technicalDetails: raw,
  };
}

/**
 * 8. Fertilizer Recommendation (Module 10)
 */
export function formatFertilizerResult(raw, inputs = {}, lang = 'en') {
  if (!raw || (raw.total_urea_kg === undefined && raw.total_urea_bags === undefined)) {
    return formatErrorExplanation('Missing fertilizer plan payload', 'Fertilizer Advisor', lang);
  }
  const area = raw.area_acres || inputs.farm_area_acres || 1;
  const ureaBags = raw.total_urea_bags !== undefined ? formatNumber(raw.total_urea_bags, 1) : formatNumber(raw.total_urea_kg / 45, 1);
  const dapBags = raw.total_dap_bags !== undefined ? formatNumber(raw.total_dap_bags, 1) : formatNumber(raw.total_dap_kg / 50, 1);
  const mopBags = raw.total_mop_bags !== undefined ? formatNumber(raw.total_mop_bags, 1) : formatNumber(raw.total_mop_kg / 50, 1);
  const ureaKg = raw.total_urea_kg !== undefined ? raw.total_urea_kg : Math.round(Number(raw.total_urea_bags || 0) * 45);
  const dapKg = raw.total_dap_kg !== undefined ? raw.total_dap_kg : Math.round(Number(raw.total_dap_bags || 0) * 50);
  const mopKg = raw.total_mop_kg !== undefined ? raw.total_mop_kg : Math.round(Number(raw.total_mop_bags || 0) * 50);

  return {
    title: pickText(
      lang,
      `Balanced Fertilizer Plan for ${raw.crop || inputs.crop || 'Your Crop'} (${area} Acres)`,
      `${raw.crop || inputs.crop || 'आपकी फसल'} (${area} एकड़) के लिए संतुलित खाद योजना`,
      `${raw.crop || inputs.crop || 'Fasal'} (${area} Acre) ke liye santulit khad yojana`
    ),
    evidenceType: 'AGRONOMIC_BASELINE',
    riskLevel: null,
    metrics: [
      { label: pickText(lang, 'Urea (45 kg bags)', 'यूरिया (45 किलो बोरी)', 'Urea'), value: `${ureaBags} bags (~${ureaKg} kg)` },
      { label: pickText(lang, 'DAP (50 kg bags)', 'डीएपी (50 किलो बोरी)', 'DAP'), value: `${dapBags} bags (~${dapKg} kg)` },
      { label: pickText(lang, 'MOP Potash (50 kg bags)', 'पोटाश MOP (50 किलो बोरी)', 'MOP Potash'), value: `${mopBags} bags (~${mopKg} kg)` },
      { label: pickText(lang, 'Estimated Input Cost', 'अनुमानित खाद खर्च', 'Est. Cost'), value: formatINR(raw.estimated_cost_inr) },
    ],
    simpleExplanation: pickText(
      lang,
      `Instead of applying all fertilizer at once, split it across sowing (basal) and active growth stages so roots absorb more nutrients with less wastage.`,
      `पूरी खाद एक साथ डालने के बजाय बुवाई (बेसल) और बढ़वार के चरणों में बाँटकर दें, ताकि पौधे अधिक पोषक तत्व सोखें और खाद बर्बाद न हो।`,
      `Poori khad ek saath mat dalein; buwai aur badhwar ke charano mein baant kar dalein taaki khad barbad na ho.`
    ),
    recommendedActions: [
      pickText(
        lang,
        'Apply full DAP and MOP during sowing (basal dose), and split Urea into 2–3 top-dressings after light irrigation.',
        'बुवाई के समय पूरा DAP और MOP डालें, तथा यूरिया को हल्की सिंचाई के बाद 2–3 किस्तों में दें।',
        'Buwai par poora DAP/MOP dalein aur Urea ko halki sinchai ke baad 2–3 baar mein dalein.'
      ),
      pickText(
        lang,
        'Safety precaution: Do not broadcast Urea on wet leaves or dry cracked soil; avoid direct seed contact with DAP.',
        'सावधानी: गीली पत्तियों या बिल्कुल सूखी मिट्टी में यूरिया न डालें; बीज और DAP को सीधे संपर्क में आने से बचाएं।',
        'Savdhani: Geeli pattiyon ya sookhi mitti mein Urea na dalein.'
      ),
    ],
    whyRecommended: pickText(
      lang,
      'Calculated from your soil NPK balance (Soil Test Crop Response / STCR method) to supply only the deficit nutrients.',
      'आपकी मिट्टी में मौजूद N-P-K की मात्रा घटाकर केवल जरूरी कमी के अनुसार (STCR विधि से) गणना की गई है।',
      'Aapki mitti ke NPK test ke hisab se sirf kami wali khad ki ganana ki gayi hai.'
    ),
    confidence: null,
    limitations: pickText(
      lang,
      'Costs use indicative subsidized cooperative rates; actual local dealer prices and organic manure (FYM) already applied can adjust doses.',
      'अनुमानित खर्च सहकारी दरों पर आधारित है। यदि आपने गोबर खाद/कम्पोस्ट डाली है, तो रासायनिक खाद की मात्रा 15–20% कम की जा सकती है।',
      'Agar aapne gobar khad (FYM) dali hai toh chemical khad 15–20% kam ki ja sakti hai.'
    ),
    dataSource: 'ICAR Soil Test Crop Response (STCR) Agronomic Matrix',
    lastUpdated: formatTimestamp(new Date().toISOString()),
    technicalDetails: raw,
  };
}

/**
 * 9. Yield Prediction (Module 11)
 */
export function formatYieldPredictionResult(raw, inputs = {}, lang = 'en') {
  if (!raw || raw.yield_per_acre_quintals === undefined) {
    return formatErrorExplanation('Missing yield estimate payload', 'Crop Yield Estimate', lang);
  }
  const low = formatNumber(raw.prediction_interval_lower, 1);
  const high = formatNumber(raw.prediction_interval_upper, 1);
  const perAcre = formatNumber(raw.yield_per_acre_quintals, 1);
  const total = formatNumber(raw.estimated_yield_quintals_total, 1);

  return {
    title: pickText(
      lang,
      `${FARMER_TERMS.yield_prediction.en}: ${perAcre} Quintals/Acre (Range: ${low}–${high} Qtl/Acre)`,
      `${FARMER_TERMS.yield_prediction.hi}: ${perAcre} क्विंटल/एकड़ (संभावित सीमा: ${low}–${high} क्विंटल/एकड़)`,
      `${FARMER_TERMS.yield_prediction.hinglish}: ${perAcre} Qtl/Acre (Range: ${low}–${high} Qtl/Acre)`
    ),
    evidenceType: 'AGRONOMIC_BASELINE',
    riskLevel: null,
    metrics: [
      { label: pickText(lang, 'Estimated Yield / Acre', 'प्रति एकड़ उपज', 'Yield / Acre'), value: `${perAcre} Qtl/Acre` },
      { label: pickText(lang, 'Expected Range', 'अनुमानित सीमा', 'Expected Range'), value: `${low}–${high} Qtl/Acre` },
      { label: pickText(lang, 'Total Field Harvest', 'कुल अनुमानित उत्पादन', 'Total Harvest'), value: `${total} Quintals` },
    ],
    simpleExplanation: pickText(
      lang,
      `For ${inputs.farm_area_acres || 'your'} acres of ${raw.crop || inputs.crop || 'crop'} under ${inputs.soil_type || 'given'} soil and ${inputs.irrigation_type || 'given'} irrigation, total expected harvest is around ${total} quintals (between ${low} and ${high} quintals per acre).`,
      `${inputs.farm_area_acres || 'आपके'} एकड़ खेत में ${raw.crop || inputs.crop || 'फसल'} का कुल अनुमानित उत्पादन लगभग ${total} क्विंटल (प्रति एकड़ ${low} से ${high} क्विंटल के बीच) रह सकता है।`,
      `Aapke ${inputs.farm_area_acres || ''} acre khet mein kul anumanit utpadan lagbhag ${total} quintal (${low}–${high} Qtl/acre) reh sakta hai.`
    ),
    recommendedActions: [
      pickText(
        lang,
        'Use the lower bound of the range when planning loan repayments or storage space so you stay financially protected.',
        'ऋण भुगतान या भंडारण की योजना बनाते समय निचली सीमा को आधार मानें ताकि आर्थिक सुरक्षा बनी रहे।',
        'Loan ya storage planning ke liye nichli range (${low} Qtl/acre) ko base maanein.'
      ),
      pickText(
        lang,
        'Timely irrigation during flowering/grain-filling and timely weed/pest scouting are the biggest levers to reach the upper range.',
        'फूल और दाना भरने के समय सही सिंचाई तथा समय पर कीट/खरपतवार नियंत्रण से ऊपरी सीमा तक उपज हासिल की जा सकती है।',
        'Phool aur dana bharne ke samay sahi sinchai se behtar upaj mil sakti hai.'
      ),
    ],
    whyRecommended: pickText(
      lang,
      'Computed via the promoted Historical District-Crop Mean Baseline adjusted for soil texture, irrigation method, rainfall deviation, and fertilizer input (preferred over GBR ML model because baseline showed lower holdout error: 1.23 vs 1.35 t/ha).',
      'यह ऐतिहासिक जिला-फसल औसत (Baseline) पर मिट्टी, सिंचाई, वर्षा और खाद के प्रभाव जोड़कर निकाला गया है (क्योंकि परीक्षण में यह मानक मॉडल जटिल ML मॉडल से अधिक सटीक रहा)।',
      'Historical district-crop baseline par mitti, sinchai, baarish aur khad ka asar jod kar nikala gaya hai.'
    ),
    confidence: buildConfidenceMeta(raw.model_confidence, lang),
    limitations: pickText(
      lang,
      'Assumes normal seasonal weather and timely pest control. Unseasonal hailstorms, terminal heatwaves, or severe disease outbreaks can significantly reduce actual harvest.',
      'यह सामान्य मौसम और समय पर फसल सुरक्षा मानकर गणना करता है। बेमौसम ओलावृष्टि, तेज लू या गंभीर रोग से वास्तविक पैदावार कम हो सकती है।',
      'Bemausham barish, olavrishti ya gambhir rog se asli upaj kam ho sakti hai.'
    ),
    dataSource: `DESAgri / UPAG Historical Yield Baseline (${raw.promotion_gate || 'BASELINE_PREFERRED'})`,
    lastUpdated: formatTimestamp(new Date().toISOString()),
    technicalDetails: raw,
  };
}

/**
 * 10. Smart Irrigation FAO-56 (Module 14)
 */
export function formatIrrigationResult(raw, inputs = {}, lang = 'en') {
  const deficitVal = raw?.soil_water_deficit_mm ?? raw?.net_irrigation_requirement_mm;
  if (!raw || deficitVal === undefined) {
    return formatErrorExplanation('Missing FAO-56 irrigation calculation', 'Smart Irrigation Advisor', lang);
  }
  const deficitMm = formatNumber(deficitVal, 2);
  const litersNum = raw.recommended_water_liters_per_acre ?? raw.liters_per_acre;
  const litersPerAcre = litersNum !== undefined ? Math.round(Number(litersNum)).toLocaleString('en-IN') : null;
  const etc = formatNumber(raw.etc_mm_day ?? raw.etc_crop_mm_day, 2);
  const et0 = formatNumber(raw.et0_mm_day ?? raw.et0_reference_mm_day, 2);
  const isUrgent = Boolean(raw.irrigation_required) || Number(deficitVal) > 4.0;

  return {
    title: pickText(
      lang,
      `${FARMER_TERMS.irrigation_deficit.en}: ${deficitMm} mm${litersPerAcre ? ` (${litersPerAcre} Liters/Acre)` : ''}`,
      `${FARMER_TERMS.irrigation_deficit.hi}: ${deficitMm} मिमी${litersPerAcre ? ` (${litersPerAcre} लीटर/एकड़)` : ''}`,
      `${FARMER_TERMS.irrigation_deficit.hinglish}: ${deficitMm} mm${litersPerAcre ? ` (${litersPerAcre} Liters/Acre)` : ''}`
    ),
    evidenceType: 'AGRONOMIC_BASELINE',
    riskLevel: isUrgent ? 'Moderate' : 'Low',
    metrics: [
      { label: pickText(lang, 'Estimated Water Deficit', 'अनुमानित पानी की कमी', 'Water Deficit'), value: `${deficitMm} mm` },
      ...(litersPerAcre ? [{ label: pickText(lang, 'Water Volume / Acre', 'प्रति एकड़ पानी', 'Water / Acre'), value: `${litersPerAcre} Liters/Acre` }] : []),
      { label: pickText(lang, 'Daily Crop Water Loss (ETc)', 'रोज़ाना नमी खर्च (ETc)', 'Daily Loss (ETc)'), value: `${etc} mm/day` },
      ...(raw.recommended_frequency_days ? [{ label: pickText(lang, 'Suggested Interval', 'सिंचाई अंतराल', 'Interval'), value: `Every ${raw.recommended_frequency_days} days` }] : []),
    ],
    simpleExplanation: pickText(
      lang,
      `Your ${inputs.crop || 'crop'} is losing roughly ${etc} mm of water per day through leaves and soil evaporation. To keep roots comfortable, it may need about ${deficitMm} mm (${litersPerAcre || 'calculated'} Liters/Acre).`,
      `आपकी ${inputs.crop || 'फसल'} से रोज़ाना लगभग ${etc} मिमी पानी भाप बनकर उड़ रहा है। जड़ों में पर्याप्त नमी बनाए रखने के लिए लगभग ${deficitMm} मिमी (${litersPerAcre || ''} लीटर/एकड़) पानी की जरूरत हो सकती है।`,
      `Aapki fasal se roz lagbhag ${etc} mm paani ud raha hai. Jadon ki nami ke liye lagbhag ${deficitMm} mm (${litersPerAcre || ''} L/Acre) paani lag sakta hai.`
    ),
    recommendedActions: [
      pickText(
        lang,
        raw.advisory || `Irrigate early morning or evening to cut evaporation loss; check topsoil moisture 5 cm deep by hand before switching on the pump.`,
        `वाष्पीकरण से पानी की बचत के लिए सुबह या शाम को सिंचाई करें। मोटर चलाने से पहले 5 सेमी गहराई की मिट्टी हाथ से छूकर नमी जांचें।`,
        `Subah ya shaam ko sinchai karein. Motor chalane se pehle 5 cm neeche ki mitti haath se check karein.`
      ),
    ],
    whyRecommended: pickText(
      lang,
      `Calculated using the UN FAO-56 Penman-Monteith physics equation (Reference ET0: ${et0} mm/day × crop stage factor minus daily rainfall).`,
      `संयुक्त राष्ट्र FAO-56 पेनमैन-मोंटीथ भौतिक सूत्र (ET0: ${et0} मिमी/दिन × फसल चरण गुणांक − वर्षा) से गणना की गई है।`,
      `UN FAO-56 Penman-Monteith formula (ET0: ${et0} mm/day × crop factor - barish) par aadharit.`
    ),
    confidence: null,
    limitations: pickText(
      lang,
      'Local soil crusting, pump discharge rate, and field slope affect exact run-time. Skip irrigation if heavy rain is forecast within 24 hours.',
      'खेत की ढलान, पंप के पानी के दबाव और मिट्टी की संरचना के अनुसार सिंचाई समय बदल सकता है। अगले 24 घंटों में भारी बारिश की संभावना हो तो सिंचाई रोक दें।',
      'Agle 24 ghante mein tez baarish ki sambhavna ho toh sinchai rok dein.'
    ),
    dataSource: 'UN FAO-56 Penman-Monteith Energy Balance Engine',
    lastUpdated: formatTimestamp(new Date().toISOString()),
    technicalDetails: raw,
  };
}

/**
 * 11. Weather & Climate Impact (Modules 15, 16)
 */
export function formatWeatherClimateResult(raw, district, lang = 'en') {
  if (!raw) {
    return formatErrorExplanation('Weather data unavailable', 'Weather & Climate Advisory', lang);
  }
  const cur = raw.current || raw;
  const temp = formatNumber(cur.temperature_c ?? cur.temperature ?? cur.temp_c, 1);
  const rh = formatNumber(cur.humidity_percent ?? cur.humidity, 0);
  const wind = formatNumber(cur.wind_speed_kmh ?? cur.wind_speed, 1);
  const rain = formatNumber(cur.rainfall_mm ?? cur.precipitation_mm ?? 0, 1);
  const isCached = String(raw.data_freshness || raw.source || '').toLowerCase().includes('cache');

  const actions = [];
  if (Number(wind) > 15) {
    actions.push(pickText(lang, `Wind speed is ${wind} km/h — avoid spraying pesticides or foliar fertilizers today to prevent drift.`, `हवा की गति ${wind} किमी/घंटा है — आज दवा या पत्तों पर छिड़काव टालें ताकि दवा उड़कर बर्बाद न हो।`, `Hawa ${wind} km/h hai — aaj spray na karein.`));
  } else {
    actions.push(pickText(lang, `Wind (${wind ?? 'low'} km/h) is calm enough for morning/evening spraying if needed.`, `हवा की गति (${wind ?? 'कम'} किमी/घंटा) सामान्य है — जरूरत होने पर सुबह या शाम छिड़काव किया जा सकता है।`, `Hawa samanya hai (${wind ?? 'kam'} km/h) — zaroorat par subah/shaam spray kar sakte hain.`));
  }
  if (Number(rain) > 5) {
    actions.push(pickText(lang, `Rain expected (${rain} mm) — pause irrigation and delay harvesting or threshing.`, `बारिश की संभावना (${rain} मिमी) — आज सिंचाई और कटाई/थ्रेसिंग रोक कर रखें।`, `Baarish ki sambhavna (${rain} mm) — sinchai aur katai rok dein.`));
  } else if (Number(temp) > 38) {
    actions.push(pickText(lang, `High heat (${temp}°C) — provide light evening irrigation to reduce crop heat stress.`, `तेज गर्मी (${temp}°C) — फसल को लू से बचाने के लिए शाम को हल्की सिंचाई दें।`, `Tez garmi (${temp}°C) — shaam ko halki sinchai karein.`));
  } else {
    actions.push(pickText(lang, 'Weather conditions are favorable for routine field scouting, weeding, and fertilizer scheduling.', 'मौसम सामान्य खेती कार्यों, निराई-गुड़ाई और खेत निरीक्षण के लिए अनुकूल है।', 'Mausam samanya kheti aur nirai-gudai ke liye anukul hai.'));
  }

  return {
    title: pickText(
      lang,
      `Field Weather Impact for ${district || raw.location || 'Your Area'}: ${temp ?? 'N/A'}°C`,
      `${district || raw.location || 'आपके क्षेत्र'} में मौसम का खेती पर असर: ${temp ?? 'N/A'}°C`,
      `${district || raw.location || 'Aapke kshetra'} ka mausam asar: ${temp ?? 'N/A'}°C`
    ),
    evidenceType: isCached ? 'CACHED_DATA' : 'ACTUAL_OBSERVATION',
    riskLevel: Number(temp) > 40 || Number(rain) > 35 || Number(wind) > 30 ? 'High' : Number(rain) > 10 || Number(wind) > 18 ? 'Moderate' : 'Low',
    metrics: [
      ...(temp !== null ? [{ label: pickText(lang, 'Temperature', 'तापमान', 'Temp'), value: `${temp}°C` }] : []),
      ...(rh !== null ? [{ label: pickText(lang, 'Air Humidity', 'हवा में नमी', 'Humidity'), value: `${rh}%` }] : []),
      ...(wind !== null ? [{ label: pickText(lang, 'Wind Speed', 'हवा की गति', 'Wind'), value: `${wind} km/h` }] : []),
      ...(rain !== null ? [{ label: pickText(lang, 'Rainfall', 'वर्षा', 'Rain'), value: `${rain} mm` }] : []),
    ],
    simpleExplanation: pickText(
      lang,
      `Current field conditions show ${temp ?? 'N/A'}°C temperature, ${rh ?? 'N/A'}% humidity, and ${wind ?? 'N/A'} km/h wind — guiding whether it is safe to spray, irrigate, or harvest today.`,
      `मौजूदा मौसम में तापमान ${temp ?? 'N/A'}°C, नमी ${rh ?? 'N/A'}% और हवा ${wind ?? 'N/A'} किमी/घंटा है — इससे आज छिड़काव, सिंचाई या कटाई का सही समय तय करने में मदद मिलती है।`,
      `Abhi temp ${temp ?? 'N/A'}°C, nami ${rh ?? 'N/A'}% aur hawa ${wind ?? 'N/A'} km/h hai.`
    ),
    recommendedActions: actions,
    whyRecommended: pickText(
      lang,
      'Derived from meteorological thresholds for pesticide spray drift (>15 km/h wind), heat stress (>38°C), and rainfall wash-off.',
      'छिड़काव बहाव (>15 किमी/घंटा हवा), लू तनाव (>38°C) और बारिश के मानकों के आधार पर।',
      'Spray drift (>15 km/h hawa), garmi (>38°C) aur baarish ke manakon par aadharit.'
    ),
    confidence: null,
    limitations: pickText(
      lang,
      'Weather forecasts represent district/grid conditions (~10 km resolution); sudden localized thunderstorms can vary village to village.',
      'मौसम पूर्वानुमान लगभग 10 किमी ग्रिड पर आधारित होता है; स्थानीय आंधी या बूंदाबांदी गांव-दर-गांव बदल सकती है।',
      'Local aandhi ya barish gaon-dar-gaon thodi badal sakti hai.'
    ),
    dataSource: raw.source || 'Open-Meteo / OpenWeatherMap Meteorological Feed',
    lastUpdated: formatTimestamp(raw.timestamp || cur.time),
    technicalDetails: raw,
  };
}

/**
 * 12. Satellite Monitoring — NDVI, EVI, NDWI, Stress (Modules 17–20)
 */
export function formatSatelliteResult(raw, lang = 'en') {
  const ndviRaw = raw?.ndvi_mean ?? raw?.ndvi;
  if (!raw || ndviRaw === undefined) {
    return formatErrorExplanation('Satellite vegetation data unavailable', 'Satellite Crop Health', lang);
  }
  const ndvi = Number(ndviRaw);
  const ndviStr = formatNumber(ndvi, 3);
  const eviStr = formatNumber(raw.evi_mean ?? raw.evi, 3);
  const ndwiStr = formatNumber(raw.ndwi_mean ?? raw.ndwi, 3);

  let statusTitle = pickText(lang, 'Healthy Green Canopy', 'स्वस्थ व हरी-भरी फसल', 'Swasth hari fasal');
  let riskLevel = 'Low';
  let simpleMeaning = pickText(
    lang,
    `Your field greenness indicator (NDVI = ${ndviStr}) shows strong, healthy crop foliage across the monitored zone.`,
    `खेत में फसल की हरियाली का संकेत (NDVI = ${ndviStr}) अच्छी और स्वस्थ फसल बढ़वार दिखा रहा है।`,
    `Khet ki hariyali ka sanket (NDVI = ${ndviStr}) achhi aur swasth fasal dikha raha hai.`
  );
  if (ndvi < 0.25) {
    statusTitle = pickText(lang, 'Sparse Foliage / Early Stage or High Stress', 'कम हरियाली / शुरुआती फसल या अधिक तनाव', 'Kam hariyali / shuruati fasal ya tanav');
    riskLevel = 'High';
    simpleMeaning = pickText(
      lang,
      `Your field greenness indicator (NDVI = ${ndviStr}) is low. This either means the crop was recently sown/harvested (bare soil), or plants are facing water/nutrient stress.`,
      `खेत में हरियाली का संकेत (NDVI = ${ndviStr}) कम है। इसका मतलब या तो फसल अभी हाल ही में बोई/काटी गई है (खाली मिट्टी), या फिर पौधों में पानी/पोषण का तनाव है।`,
      `Hariyali sanket (NDVI = ${ndviStr}) kam hai — ya toh nayi buwai/katai hui hai, ya fasal mein paani/poshan ka tanav hai.`
    );
  } else if (ndvi < 0.5) {
    statusTitle = pickText(lang, 'Moderate Greenness — Developing Crop', 'मध्यम हरियाली — बढ़ती हुई फसल', 'Madhyam hariyali — badhti fasal');
    riskLevel = 'Moderate';
    simpleMeaning = pickText(
      lang,
      `Your field greenness indicator (NDVI = ${ndviStr}) shows moderate canopy cover, typical of early-to-mid crop growth or mild moisture stress.`,
      `खेत में हरियाली का संकेत (NDVI = ${ndviStr}) मध्यम है, जो बढ़ती फसल या हल्के नमी तनाव का संकेत हो सकता है।`,
      `Hariyali sanket (NDVI = ${ndviStr}) madhyam hai — badhti fasal ya halki nami ki kami ka sanket.`
    );
  }

  return {
    title: pickText(lang, `Satellite Field Check: ${statusTitle}`, `सैटेलाइट खेत जांच: ${statusTitle}`, `Satellite Check: ${statusTitle}`),
    evidenceType: String(raw.data_quality || '').toLowerCase().includes('sim') ? 'SIMULATION' : 'ACTUAL_OBSERVATION',
    riskLevel,
    metrics: [
      { label: FARMER_TERMS.ndvi[normalizeLang(lang)], value: ndviStr },
      ...(eviStr !== null ? [{ label: FARMER_TERMS.evi[normalizeLang(lang)], value: eviStr }] : []),
      ...(ndwiStr !== null ? [{ label: FARMER_TERMS.ndwi[normalizeLang(lang)], value: ndwiStr }] : []),
      ...(raw.cloud_cover_percent !== undefined ? [{ label: pickText(lang, 'Cloud Cover', 'बादल आवरण', 'Cloud Cover'), value: `${formatNumber(raw.cloud_cover_percent, 1)}%` }] : []),
    ],
    simpleExplanation: simpleMeaning,
    recommendedActions: [
      pickText(
        lang,
        ndvi < 0.25
          ? 'Walk the weaker patches of the field to check soil moisture, germination gaps, or pest attack.'
          : 'Compare this reading against your next 5-day satellite pass to spot any sudden greenness drop early.',
        ndvi < 0.25
          ? 'खेत के कमजोर हिस्सों में जाकर मिट्टी की नमी, अंकुरण या कीट प्रकोप की जांच करें।'
          : 'अचानक हरियाली गिरने का समय रहते पता लगाने के लिए अगले 5 दिन के सैटेलाइट अपडेट से इसकी तुलना करें।',
        ndvi < 0.25
          ? 'Khet ke kamzor hisson mein jaakar nami ya keet check karein.'
          : 'Agle 5 din ke satellite pass se tulna karein.'
      ),
    ],
    whyRecommended: pickText(
      lang,
      'Computed from Copernicus Sentinel-2 optical light reflectance (Near-Infrared vs Red bands) at 10-meter pixel resolution.',
      'कोपरनिकस सेंटिनल-2 उपग्रह की 10-मीटर ऑप्टिकल इमेज (इन्फ्रारेड व लाल किरणों के अनुपात) से गणना।',
      'Copernicus Sentinel-2 satellite (10m resolution) ki roshni ke anupat se nikala gaya hai.'
    ),
    confidence: null,
    limitations: pickText(
      lang,
      'Optical satellites cannot see through thick monsoon clouds (>20% cloud cover reduces accuracy) and update every ~5 days, not live video.',
      'ऑप्टिकल उपग्रह घने बादलों के आर-पार नहीं देख सकते (>20% बादल होने पर सटीकता घटती है) और हर ~5 दिन में अपडेट होते हैं।',
      'Ghane badal hone par satellite accuracy kam hoti hai; yeh live video nahi hai (~5 din mein update hota hai).'
    ),
    dataSource: raw.data_quality || 'Copernicus Sentinel-2 L2A (ESA Open Access)',
    lastUpdated: formatTimestamp(raw.acquisition_date || raw.capture_date || raw.timestamp),
    technicalDetails: raw,
  };
}

/**
 * 13. Mandi Prices & 15-Day Price Forecasting (Modules 21, 22, 23)
 */
export function formatPriceForecastResult(raw, lang = 'en') {
  const pts = raw?.forecasts;
  if (!Array.isArray(pts) || pts.length === 0) {
    return formatErrorExplanation('Missing mandi forecast trajectory', 'Mandi Price Forecast', lang);
  }
  const first = pts[0];
  const last = pts[pts.length - 1];
  const minLow = Math.min(...pts.map((p) => Number(p.confidence_interval_low || p.predicted_modal_price)));
  const maxHigh = Math.max(...pts.map((p) => Number(p.confidence_interval_high || p.predicted_modal_price)));
  const trendUp = Number(last.predicted_modal_price) >= Number(first.predicted_modal_price);

  return {
    title: pickText(
      lang,
      `${raw.commodity} (${raw.market || 'Mandi'}) — ${raw.forecast_horizon_days || pts.length}-Day Price Outlook: ${formatINR(minLow)} to ${formatINR(maxHigh)} / Quintal`,
      `${raw.commodity} (${raw.market || 'मंडी'}) — ${raw.forecast_horizon_days || pts.length} दिन का अनुमानित भाव: ${formatINR(minLow)} से ${formatINR(maxHigh)} / क्विंटल`,
      `${raw.commodity} (${raw.market || 'Mandi'}) — ${raw.forecast_horizon_days || pts.length}-Din Anumanit Bhav: ${formatINR(minLow)} – ${formatINR(maxHigh)} / Quintal`
    ),
    evidenceType: 'AGRONOMIC_BASELINE',
    riskLevel: null,
    metrics: [
      { label: pickText(lang, 'Start Estimate', 'शुरुआती अनुमान', 'Start'), value: `${formatINR(first.predicted_modal_price)}/Qtl` },
      { label: pickText(lang, 'End Estimate', 'अंतिम अनुमान', 'End'), value: `${formatINR(last.predicted_modal_price)}/Qtl` },
      { label: pickText(lang, 'Uncertainty Band', 'संभावित उतार-चढ़ाव सीमा', 'Range'), value: `${formatINR(minLow)}–${formatINR(maxHigh)}/Qtl` },
      { label: pickText(lang, 'Direction', 'रुझान', 'Trend'), value: trendUp ? pickText(lang, 'Stable / Mild Rise', 'स्थिर / हल्की तेजी', 'Sthir / Halki Tezi') : pickText(lang, 'Mild Softening', 'हल्की नरमी', 'Halki Narami') },
    ],
    simpleExplanation: pickText(
      lang,
      `Over the next ${raw.forecast_horizon_days || pts.length} days, ${raw.commodity} modal prices are projected within ${formatINR(minLow)}–${formatINR(maxHigh)} per quintal (100 kg). The wider band in later days reflects higher uncertainty further into the future.`,
      `अगले ${raw.forecast_horizon_days || pts.length} दिनों में ${raw.commodity} का भाव ${formatINR(minLow)} से ${formatINR(maxHigh)} प्रति क्विंटल (100 किलो) के बीच रहने का अनुमान है। आगे के दिनों में अनिश्चितता बढ़ जाती है।`,
      `Agle ${raw.forecast_horizon_days || pts.length} din mein ${raw.commodity} ka bhav ${formatINR(minLow)}–${formatINR(maxHigh)}/quintal rehne ka anuman hai.`
    ),
    recommendedActions: [
      pickText(
        lang,
        'Always verify same-day live auction rates at your local APMC mandi or e-NAM portal before loading produce onto a tractor/truck.',
        'फसल ट्रॉली में भरने से पहले अपनी नजदीकी APMC मंडी या e-NAM पोर्टल पर उसी दिन की बोली दर अवश्य जांचें।',
        'Fasal mandi le jaane se pehle local APMC ya e-NAM par usi din ka live bhav zaroor check karein.'
      ),
      pickText(
        lang,
        'Compare expected price gain against storage and transport costs before deciding to hold produce.',
        'फसल रोकने से पहले संभावित भाव बढ़ोतरी और भंडारण/ढुलाई खर्च की तुलना करें।',
        'Fasal rokne se pehle storage aur kiraye ke kharch ki tulna karein.'
      ),
    ],
    whyRecommended: pickText(
      lang,
      'Anchored to official CACP MSP reference prices and per-commodity seasonal patterns (deprecated pooled ML regressor is excluded from production).',
      'आधिकारिक CACP MSP संदर्भ दर और फसल-वार मौसमी रुझान पर आधारित (कमजोर बहु-फसल ML मॉडल को उत्पादन से हटा दिया गया है)।',
      'Official CACP MSP aur fasal-war seasonal trend par aadharit.'
    ),
    confidence: null,
    limitations: pickText(
      lang,
      'Planning estimate only — NEVER guarantees future mandi auction prices. Sudden weather shocks, export/import duty changes, or bulk arrivals can move rates sharply.',
      'यह केवल योजना बनाने के लिए अनुमान है — भविष्य की मंडी बोली दर की कोई गारंटी नहीं है। सरकारी नीति बदलाव या भारी आवक से भाव तुरंत बदल सकते हैं।',
      'Yeh bhavishya ke auction rate ki guarantee nahi hai; achanak aawak ya sarkari niti se bhav badal sakte hain.'
    ),
    dataSource: raw.model_name || 'CACP MSP Reference & Per-Commodity Seasonal Baseline (AGMARKNET)',
    lastUpdated: formatTimestamp(new Date().toISOString()),
    technicalDetails: raw,
  };
}

/**
 * 14. Profit & Cost Calculator (Module 24)
 */
export function formatEconomicsResult(raw, inputs = {}, lang = 'en') {
  if (!raw || raw.net_profit_loss_inr === undefined) {
    return formatErrorExplanation('Missing farm economics calculation', 'Profit & Cost Calculator', lang);
  }
  const profit = Number(raw.net_profit_loss_inr);
  const isProfit = profit >= 0;

  return {
    title: isProfit
      ? pickText(lang, `Estimated Net Profit: ${formatINR(profit)} (ROI: ${raw.roi_percentage}%)`, `अनुमानित शुद्ध मुनाफा: ${formatINR(profit)} (ROI: ${raw.roi_percentage}%)`, `Anumanit Shuddh Munafa: ${formatINR(profit)} (ROI: ${raw.roi_percentage}%)`)
      : pickText(lang, `Estimated Net Loss: ${formatINR(Math.abs(profit))}`, `अनुमानित शुद्ध घाटा: ${formatINR(Math.abs(profit))}`, `Anumanit Ghata: ${formatINR(Math.abs(profit))}`),
    evidenceType: 'AGRONOMIC_BASELINE',
    riskLevel: !isProfit ? 'High' : Number(raw.roi_percentage) < 25 ? 'Moderate' : 'Low',
    metrics: [
      { label: pickText(lang, 'Total Cost', 'कुल लागत', 'Total Cost'), value: formatINR(raw.total_cost_inr) },
      { label: pickText(lang, 'Expected Revenue', 'अनुमानित आय', 'Revenue'), value: formatINR(raw.total_expected_revenue_inr) },
      { label: pickText(lang, 'Net Profit / Loss', 'शुद्ध लाभ/हानि', 'Net Profit'), value: formatINR(profit) },
      { label: pickText(lang, 'Break-Even Price', 'लागत वसूली भाव', 'Break-Even'), value: `${formatINR(raw.break_even_price_per_quintal_inr)}/Qtl` },
    ],
    simpleExplanation: pickText(
      lang,
      `You need to sell above ${formatINR(raw.break_even_price_per_quintal_inr)} per quintal just to recover your total farming cost of ${formatINR(raw.total_cost_inr)}. At your expected selling rate, estimated net return is ${formatINR(profit)}.`,
      `अपनी कुल लागत ${formatINR(raw.total_cost_inr)} निकालने के लिए आपको कम से कम ${formatINR(raw.break_even_price_per_quintal_inr)} प्रति क्विंटल से ऊपर बेचना होगा। अनुमानित बिक्री दर पर शुद्ध बचत ${formatINR(profit)} हो सकती है।`,
      `Apni kul lagat ${formatINR(raw.total_cost_inr)} nikalne ke liye kam se kam ${formatINR(raw.break_even_price_per_quintal_inr)}/quintal se upar bechna zaroori hai.`
    ),
    recommendedActions: [
      pickText(
        lang,
        'Record actual bills in Farm Ledger as the season progresses so you can compare planned vs. real expenses.',
        'सीजन के दौरान असली बिल और खर्च फार्म बहीखाते में दर्ज करते रहें ताकि अनुमान और वास्तविक खर्च का मिलान हो सके।',
        'Season ke dauran asli bills Farm Ledger mein note karein.'
      ),
    ],
    whyRecommended: pickText(
      lang,
      'Exact accounting arithmetic from your entered seed, fertilizer, labor, machinery, irrigation, yield, and selling-price inputs.',
      'आपके द्वारा दर्ज बीज, खाद, मजदूरी, मशीन, सिंचाई, उपज और बिक्री दर के सटीक हिसाब पर आधारित।',
      'Aapke darj kiye gaye beej, khad, mazdoori aur bhav ke hisab par aadharit.'
    ),
    confidence: null,
    limitations: pickText(
      lang,
      'Excludes land lease rent, unforeseen crop damage, or post-harvest transport/commission fees unless added to your cost inputs.',
      'यदि आपने ठेका/पट्टा किराया या मंडी ढुलाई/आढ़त नहीं जोड़ी है, तो वास्तविक बचत थोड़ी कम हो सकती है।',
      'Mandi kiraya ya zameen ka theka shamil na hone par asli bachat thodi kam ho sakti hai.'
    ),
    dataSource: 'KishanMitra Farm Economics Accounting Engine',
    lastUpdated: formatTimestamp(new Date().toISOString()),
    technicalDetails: raw,
  };
}

/**
 * 15. Digital Farm Twin Simulation (Module 25) — MUST clearly distinguish SIMULATION from real observations!
 */
export function formatDigitalTwinResult(raw, inputs = {}, lang = 'en') {
  if (!raw || raw.projected_yield_quintals === undefined) {
    return formatErrorExplanation('Missing Digital Twin simulation output', 'Digital Farm Twin', lang);
  }
  const score = formatNumber(raw.climate_resilience_score ?? raw.resilience_score ?? raw.sustainability_score, 1);
  const inputCost = raw.projected_input_cost_inr ?? raw.estimated_input_cost_inr;

  return {
    title: pickText(
      lang,
      `SIMULATION Result (${raw.target_crop || inputs.target_crop || 'Crop'}): Projected ${formatNumber(raw.projected_yield_quintals, 1)} Quintals Total`,
      `सिमुलेशन परिणाम (${raw.target_crop || inputs.target_crop || 'फसल'}): संभावित कुल उपज ${formatNumber(raw.projected_yield_quintals, 1)} क्विंटल`,
      `SIMULATION Result (${raw.target_crop || inputs.target_crop || 'Fasal'}): Anumanit ${formatNumber(raw.projected_yield_quintals, 1)} Quintals`
    ),
    evidenceType: 'SIMULATION',
    riskLevel: Number(score) < 5 ? 'High' : Number(score) < 7.5 ? 'Moderate' : 'Low',
    metrics: [
      { label: pickText(lang, 'Simulated Yield', 'सिमुलेटेड उपज', 'Sim. Yield'), value: `${formatNumber(raw.projected_yield_quintals, 1)} Quintals` },
      { label: pickText(lang, 'Est. Input Cost', 'अनुमानित लागत', 'Est. Cost'), value: formatINR(inputCost) },
      { label: pickText(lang, 'Projected Net Profit', 'संभावित शुद्ध लाभ', 'Proj. Profit'), value: formatINR(raw.projected_net_profit_inr) },
      ...(score !== null ? [{ label: pickText(lang, 'Resilience Score', 'जोखिम सहनशीलता', 'Resilience'), value: `${score} / 10` }] : []),
    ],
    simpleExplanation: pickText(
      lang,
      `This is a computer "what-if" simulation testing how ${inputs.rainfall_scenario || 'your chosen weather/input scenario'} could affect harvest and profit. It is NOT a real sensor measurement from your field.`,
      `यह एक कंप्यूटर "क्या-होगा-यदि (What-If)" सिमुलेशन है जो दिखाता है कि ${inputs.rainfall_scenario || 'चुनी गई स्थिति'} का उपज और मुनाफे पर क्या असर पड़ सकता है। यह खेत का वास्तविक माप नहीं है।`,
      `Yeh computer "what-if" simulation hai — yeh aapke khet ka asli sensor measurement NAHI hai.`
    ),
    recommendedActions: [
      pickText(
        lang,
        'Run 2–3 different scenarios (e.g., Normal Rain vs. -25% Deficit) to see how much backup irrigation or crop insurance you should plan.',
        '2–3 अलग स्थितियां (जैसे सामान्य बारिश बनाम 25% कम बारिश) चलाकर तुलना करें कि कितनी अतिरिक्त सिंचाई या बीमा जरूरी होगा।',
        'Normal rain aur kam baarish ke 2–3 scenario run karke tulna karein.'
      ),
    ],
    whyRecommended: pickText(
      lang,
      'Coupled water-stress, fertilizer-response, and cost simulation model built for safe pre-season planning without risking your real crop.',
      'बिना वास्तविक फसल को जोखिम में डाले, सीजन से पहले योजना बनाने के लिए जल-तनाव व लागत सिमुलेशन मॉडल।',
      'Asli fasal par jokhim liye bina season se pehle planning ke liye simulation model.'
    ),
    confidence: null,
    limitations: pickText(
      lang,
      'SIMULATION ONLY: Real field outcomes depend on actual weather, seed quality, soil heterogeneity, and mandi prices at harvest.',
      'केवल सिमुलेशन: वास्तविक परिणाम असली मौसम, बीज गुणवत्ता और कटाई के समय मंडी भाव पर निर्भर करेंगे।',
      'SIMULATION ONLY: Asli natije mausam, beej aur mandi bhav par nirbhar karenge.'
    ),
    dataSource: `KishanMitra Digital Farm Twin Simulator (Run: ${raw.simulation_id || 'SIM'})`,
    lastUpdated: formatTimestamp(raw.timestamp),
    technicalDetails: raw,
  };
}

/**
 * 16. OCR Document Extraction (Module 30) — MUST ask farmer to verify & confirm uncertain values!
 */
export function formatOCRResult(raw, lang = 'en') {
  if (!raw || !raw.extracted_data) {
    return formatErrorExplanation('Could not extract readable fields from document', 'Agricultural Document OCR', lang);
  }
  const fields = raw.extracted_data || {};
  const metrics = Object.entries(fields)
    .filter(([k]) => k !== 'document_class')
    .slice(0, 6)
    .map(([k, v]) => ({
      label: k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      value: Array.isArray(v) ? v.join(', ') : String(v),
    }));

  return {
    title: pickText(
      lang,
      `Document Scanned (${raw.document_type || 'Agri Document'}) — Please Verify Before Saving`,
      `दस्तावेज़ पढ़ा गया (${raw.document_type || 'कृषि दस्तावेज़'}) — सहेजने से पहले जांचें`,
      `Document Scan Hua (${raw.document_type || 'Agri Document'}) — Save karne se pehle check karein`
    ),
    evidenceType: 'ALGORITHMIC_ESTIMATE',
    riskLevel: null,
    metrics,
    simpleExplanation: pickText(
      lang,
      'KishanMitra read the key fields from your document. Because paper folds, stamps, or handwriting can cause reading mistakes, nothing is synced to your farm ledger or soil records until you review and press Confirm.',
      'किसानमित्र ने आपके दस्तावेज़ से मुख्य जानकारी निकाल ली है। मुड़े हुए कागज, मुहर या लिखावट से गलती हो सकती है, इसलिए जब तक आप जांच कर "पुष्टि करें" नहीं दबाते, डेटा आपके रिकॉर्ड में नहीं जोड़ा जाएगा।',
      'Document se main jankari nikal li gayi hai. Stamp ya handwriting se galti ho sakti hai, isliye Confirm dabane se pehle sabhi numbers check zaroor karein.'
    ),
    recommendedActions: [
      pickText(
        lang,
        'Compare every extracted number (especially NPK, pH, ₹ amount, or Khasra number) against your physical paper copy.',
        'निकाले गए हर नंबर (विशेषकर NPK, pH, ₹ राशि या खसरा नंबर) का अपने असली कागज से मिलान करें।',
        'Har number (NPK, pH, Rs. rashi ya Khasra number) ko apne asli paper se mila lein.'
      ),
      pickText(
        lang,
        'Click "Confirm & Sync to Records" only after verifying all values are accurate.',
        'सभी मान सही होने के बाद ही "Confirm & Sync to Records" पर क्लिक करें।',
        'Sabhi values sahi hone par hi "Confirm & Sync" par click karein.'
      ),
    ],
    whyRecommended: pickText(
      lang,
      'Human-in-the-loop verification prevents wrong soil doses or wrong expense totals from entering your permanent farm records.',
      'किसान द्वारा अंतिम जांच सुनिश्चित करती है कि गलत खाद या गलत खर्च आपके स्थायी रिकॉर्ड में न जाए।',
      'Aapki pushti se galat data aapke permanent farm records mein jaane se rukta hai.'
    ),
    confidence: buildConfidenceMeta(raw.confidence_score, lang),
    limitations: pickText(
      lang,
      'Faded ink, crumpled receipts, or low-light photos reduce OCR accuracy. Always keep your original physical receipt/Soil Health Card.',
      'हल्की स्याही, मुड़ी रसीद या कम रोशनी की फोटो में OCR सटीकता घट सकती है। अपनी मूल रसीद सुरक्षित रखें।',
      'Halki syahi ya kam roshni mein OCR galti kar sakta hai. Asli raseed surakshit rakhein.'
    ),
    dataSource: `KishanMitra Document OCR (${raw.status || 'PENDING_FARMER_CONFIRMATION'})`,
    lastUpdated: formatTimestamp(raw.processed_at),
    technicalDetails: raw,
  };
}

/**
 * 17. Research Lab ML Metrics Explainer (Module 50)
 * Explains Accuracy, Precision, Recall, F1-Score, MAE, RMSE, R2 in plain human language!
 */
export function formatResearchLabMetrics(exp, lang = 'en') {
  if (!exp) {
    return formatErrorExplanation('Missing experiment metrics', 'AI/ML Research Lab', lang);
  }
  const m = exp.metrics || exp;
  const metricsList = [];
  const explanations = [];

  if (m.accuracy !== undefined) {
    const pct = Number(m.accuracy) <= 1 ? (Number(m.accuracy) * 100).toFixed(1) : Number(m.accuracy).toFixed(1);
    metricsList.push({ label: pickText(lang, 'Overall Correctness (Accuracy)', 'कुल सही अनुमान (Accuracy)', 'Accuracy'), value: `${pct}%` });
    explanations.push(pickText(lang, `Accuracy (${pct}%): Out of 100 test cases, the model got roughly ${Math.round(Number(pct))} right.`, `सटीकता (${pct}%): 100 जांच नमूनों में से मॉडल ने लगभग ${Math.round(Number(pct))} सही बताए।`, `Accuracy (${pct}%): 100 mein se lagbhag ${Math.round(Number(pct))} sahi anuman.`));
  }
  if (m.precision !== undefined) {
    const pct = Number(m.precision) <= 1 ? (Number(m.precision) * 100).toFixed(1) : Number(m.precision).toFixed(1);
    metricsList.push({ label: pickText(lang, 'Alert Reliability (Precision)', 'चेतावनी की सटीकता (Precision)', 'Precision'), value: `${pct}%` });
    explanations.push(pickText(lang, `Precision (${pct}%): When the model raises an alert, how often it is actually right (fewer false alarms).`, `प्रिसिजन (${pct}%): जब मॉडल कोई चेतावनी देता है, तो वह कितनी बार सच होती है (कम झूठी चेतावनियां)।`, `Precision (${pct}%): Jab model alert de, toh kitni baar sahi hota hai.`));
  }
  if (m.recall !== undefined) {
    const pct = Number(m.recall) <= 1 ? (Number(m.recall) * 100).toFixed(1) : Number(m.recall).toFixed(1);
    metricsList.push({ label: pickText(lang, 'Problem Catch Rate (Recall)', 'समस्या पकड़ने की क्षमता (Recall)', 'Recall'), value: `${pct}%` });
    explanations.push(pickText(lang, `Recall (${pct}%): Out of all real cases present, how many the model successfully caught without missing.`, `रिकॉल (${pct}%): खेत में मौजूद वास्तविक समस्याओं में से मॉडल कितने को बिना चूके पकड़ पाया।`, `Recall (${pct}%): Asli samasyaon mein se model ne kitno ko pakda.`));
  }
  if (m.f1_score !== undefined) {
    const pct = Number(m.f1_score) <= 1 ? (Number(m.f1_score) * 100).toFixed(1) : Number(m.f1_score).toFixed(1);
    metricsList.push({ label: pickText(lang, 'Balanced Score (F1-Score)', 'संतुलित स्कोर (F1-Score)', 'F1-Score'), value: `${pct}%` });
  }
  if (m.mae !== undefined) {
    metricsList.push({ label: pickText(lang, 'Average Error (MAE)', 'औसत अंतर (MAE)', 'Avg Error (MAE)'), value: `${formatNumber(m.mae, 2)}` });
    explanations.push(pickText(lang, `MAE (${formatNumber(m.mae, 2)}): Average size of the model's prediction miss — lower is better.`, `MAE (${formatNumber(m.mae, 2)}): अनुमान और वास्तविक मान के बीच औसत अंतर — जितना कम उतना बेहतर।`, `MAE (${formatNumber(m.mae, 2)}): Anuman aur asli value mein ausat antar — jitna kam utna achha.`));
  }
  if (m.r2_score !== undefined) {
    metricsList.push({ label: pickText(lang, 'Pattern Fit (R²)', 'पैटर्न मिलान (R²)', 'Pattern Fit (R²)'), value: `${formatNumber(m.r2_score, 3)}` });
  }

  return {
    title: pickText(
      lang,
      `Plain-Language Model Summary: ${exp.title || exp.model_architecture || 'Trained Model'}`,
      `मॉडल परिणाम की सरल व्याख्या: ${exp.title || exp.model_architecture || 'प्रशिक्षित मॉडल'}`,
      `Model Summary: ${exp.title || exp.model_architecture || 'Trained Model'}`
    ),
    evidenceType: 'AI_PREDICTION',
    riskLevel: null,
    metrics: metricsList,
    simpleExplanation: explanations.join(' ') || pickText(lang, 'Model training completed on your selected dataset split.', 'चुने गए डेटासेट पर मॉडल प्रशिक्षण पूरा हुआ।', 'Dataset par model training poori hui.'),
    recommendedActions: [
      pickText(
        lang,
        'Always compare a trained model against a simple historical average before relying on it for real farm decisions.',
        'किसी भी मॉडल को असली खेती में इस्तेमाल करने से पहले हमेशा सामान्य ऐतिहासिक औसत (Baseline) से तुलना करें।',
        'Model ko asli kheti mein use karne se pehle simple baseline se compare zaroor karein.'
      ),
    ],
    whyRecommended: pickText(
      lang,
      'Translates data-science evaluation scores into clear practical meaning so every farmer can judge model trustworthiness.',
      'डेटा-साइंस स्कोर को सरल भाषा में समझाता है ताकि हर किसान मॉडल की विश्वसनीयता खुद समझ सके।',
      'Technical ML scores ko saral bhasha mein samjhane ke liye.'
    ),
    confidence: null,
    limitations: pickText(
      lang,
      'High training accuracy on a small dataset does not guarantee real-world field accuracy. Test on fresh seasonal records from your own farm.',
      'छोटे डेटासेट पर उच्च सटीकता का मतलब यह नहीं कि हर खेत में वही परिणाम मिलेगा। ताजा मौसमी डेटा पर पुनः परीक्षण करें।',
      'Chhote dataset par high accuracy har khet mein guarantee nahi deti.'
    ),
    dataSource: `My AI/ML Research Lab (${exp.model_architecture || 'Private Experiment'})`,
    lastUpdated: formatTimestamp(exp.created_at),
    technicalDetails: exp,
  };
}

/**
 * 18. Generic Human Formatter for Farm Planner, Crop Rotation, Quality, Allied (Finance, Livestock, Fisheries, Greenhouse), Reports & Assistant
 */
export function formatModuleAdvisory({
  title,
  evidenceType = 'AGRONOMIC_BASELINE',
  riskLevel = null,
  metrics = [],
  simpleExplanation,
  recommendedActions = [],
  whyRecommended,
  confidence = null,
  limitations,
  dataSource,
  lastUpdated,
  previousComparison = null,
  technicalDetails = null,
  lang = 'en',
}) {
  return {
    title: title || pickText(lang, 'Advisory Result', 'कृषि सलाह परिणाम', 'Advisory Result'),
    evidenceType: EVIDENCE_TYPES[evidenceType] ? evidenceType : 'AGRONOMIC_BASELINE',
    riskLevel,
    metrics: Array.isArray(metrics) ? metrics : [],
    simpleExplanation: simpleExplanation || '',
    recommendedActions: Array.isArray(recommendedActions) ? recommendedActions : [],
    whyRecommended: whyRecommended || '',
    confidence: confidence !== null && confidence !== undefined ? buildConfidenceMeta(confidence, lang) : null,
    limitations: limitations || pickText(lang, 'Verify against local field conditions and official agricultural department guidelines.', 'स्थानीय खेत की स्थिति और सरकारी कृषि विभाग के दिशानिर्देशों से मिलान अवश्य करें।', 'Local khet ki sthiti se milan zaroor karein.'),
    dataSource: dataSource || 'KishanMitra Agronomic Repository',
    lastUpdated: formatTimestamp(lastUpdated),
    previousComparison,
    technicalDetails,
  };
}
