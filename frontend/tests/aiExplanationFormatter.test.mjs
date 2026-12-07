import test from 'node:test';
import assert from 'node:assert/strict';

import {
  FARMER_TERMS,
  buildConfidenceMeta,
  formatErrorExplanation,
  formatDiseaseResult,
  formatSeverityResult,
  formatPestResult,
  formatWeedResult,
  formatNutrientResult,
  formatCropRecommendationResult,
  formatSoilHealthResult,
  formatFertilizerResult,
  formatYieldPredictionResult,
  formatIrrigationResult,
  formatWeatherClimateResult,
  formatSatelliteResult,
  formatPriceForecastResult,
  formatEconomicsResult,
  formatDigitalTwinResult,
  formatOCRResult,
  formatResearchLabMetrics,
} from '../src/utils/aiExplanationFormatter.js';

test('Language switching preserves exact numerical values and units across English, Hindi, and Hinglish', () => {
  const sampleYield = {
    crop: 'Wheat',
    yield_per_acre_quintals: 22.5,
    estimated_yield_quintals_total: 112.5,
    prediction_interval_lower: 20.7,
    prediction_interval_upper: 24.3,
    model_confidence: 0.89,
    promotion_gate: 'BASELINE_PREFERRED',
  };

  const en = formatYieldPredictionResult(sampleYield, { crop: 'Wheat', farm_area_acres: 5 }, 'en');
  const hi = formatYieldPredictionResult(sampleYield, { crop: 'Wheat', farm_area_acres: 5 }, 'hi');
  const hinglish = formatYieldPredictionResult(sampleYield, { crop: 'Wheat', farm_area_acres: 5 }, 'hinglish');

  assert.equal(en.metrics[0].value, '22.5 Qtl/Acre');
  assert.equal(hi.metrics[0].value, '22.5 Qtl/Acre');
  assert.equal(hinglish.metrics[0].value, '22.5 Qtl/Acre');
  assert.equal(en.confidence.percent, 89);
  assert.equal(hi.confidence.percent, 89);
  assert.equal(hinglish.confidence.percent, 89);
  assert.match(hi.title, /अनुमानित फसल उत्पादन/);
  assert.match(en.title, /Estimated Crop Production/);
  assert.match(hinglish.title, /Anumanit fasal utpadan/);
});

test('Farmer vocabulary glossary preserves scientific terms in brackets', () => {
  assert.match(FARMER_TERMS.ndvi.hi, /NDVI/);
  assert.match(FARMER_TERMS.soil_ph.hi, /Soil pH/);
  assert.match(FARMER_TERMS.irrigation_deficit.hi, /Irrigation Deficit/);
  assert.match(FARMER_TERMS.confidence.hi, /Model Confidence/);
});

test('Confidence metadata never fabricates percentages and warns on low confidence (<70%)', () => {
  assert.equal(buildConfidenceMeta(null, 'en'), null);
  assert.equal(buildConfidenceMeta(undefined, 'hi'), null);
  assert.equal(buildConfidenceMeta('not-a-number', 'en'), null);

  const low = buildConfidenceMeta(0.58, 'en');
  assert.equal(low.percent, 58);
  assert.equal(low.level, 'Low');
  assert.match(low.note, /early possibility|KVK/i);

  const lowHi = buildConfidenceMeta(0.62, 'hi');
  assert.equal(lowHi.percent, 62);
  assert.match(lowHi.note, /कम भरोसा/);
});

test('Disease detection always labels possibility and non-neural algorithmic basis (never confirmed lab diagnosis)', () => {
  const raw = {
    crop: 'Rice',
    affected_area_percentage: 12.4,
    image_quality: 'Good',
    source_model: 'Algorithmic Colorimetric (ExG) & ICAR Symptom Diagnosis v2.4 (Non-Neural)',
    top_prediction: {
      disease_name: 'Blast (Magnaporthe oryzae)',
      confidence: 0.88,
      severity_level: 'Moderate',
      symptoms: ['Spindle lesions with brown borders'],
      treatment_organic: ['Neem oil 1500 ppm @ 3 ml/L'],
      treatment_chemical: ['Tricyclazole 75% WP @ 0.6 g/L'],
    },
  };
  const en = formatDiseaseResult(raw, 'Rice', 'en');
  assert.equal(en.evidenceType, 'ALGORITHMIC_ESTIMATE');
  assert.match(en.title, /Possible Blast/i);
  assert.match(en.simpleExplanation, /not a confirmed laboratory diagnosis/i);
  assert.match(en.limitations, /not a trained deep-learning neural network/i);
  assert.equal(en.riskLevel, 'Moderate');
});

test('Digital Farm Twin clearly distinguishes SIMULATION from real observations', () => {
  const raw = {
    simulation_id: 'SIM-1234',
    target_crop: 'Wheat',
    projected_yield_quintals: 50.0,
    projected_input_cost_inr: 19500,
    projected_net_profit_inr: 94250,
    climate_resilience_score: 7.5,
  };
  const en = formatDigitalTwinResult(raw, { target_crop: 'Wheat', rainfall_scenario: 'Deficit -20%' }, 'en');
  const hi = formatDigitalTwinResult(raw, { target_crop: 'Wheat', rainfall_scenario: 'Deficit -20%' }, 'hi');
  assert.equal(en.evidenceType, 'SIMULATION');
  assert.match(en.simpleExplanation, /NOT a real sensor measurement/i);
  assert.match(hi.simpleExplanation, /वास्तविक खेत का माप नहीं|खेत का वास्तविक माप नहीं/);
});

test('OCR explanation asks farmer to confirm values before saving', () => {
  const raw = {
    document_type: 'Soil Health Card',
    confidence_score: 0.96,
    status: 'PENDING_FARMER_CONFIRMATION',
    extracted_data: { document_class: 'SOIL_HEALTH_CARD', nitrogen_kg_ha: 215, ph: 7.4 },
  };
  const en = formatOCRResult(raw, 'en');
  const hi = formatOCRResult(raw, 'hi');
  assert.match(en.title, /Verify Before Saving/i);
  assert.match(hi.title, /सहेजने से पहले जांचें/);
  assert.equal(en.metrics.length, 2);
});

test('Satellite NDVI, Irrigation FAO-56, Soil Health, Fertilizer, Mandi Forecast, Economics & Research Lab format cleanly with units', () => {
  const sat = formatSatelliteResult({ ndvi_mean: 0.18, evi_mean: 0.11, ndwi_mean: -0.22, cloud_cover_percent: 4.5 }, 'hi');
  assert.equal(sat.riskLevel, 'High');
  assert.equal(sat.metrics[0].value, '0.180');

  const irr = formatIrrigationResult({ et0_mm_day: 5.0, etc_mm_day: 5.75, soil_water_deficit_mm: 5.75, recommended_water_liters_per_acre: 23269, irrigation_required: true }, { crop: 'Wheat' }, 'en');
  assert.match(irr.title, /5\.75 mm/);
  assert.match(irr.title, /23,269 Liters\/Acre/);

  const soil = formatSoilHealthResult({ soil_ph: 7.2, nitrogen_kg_ha: 220, phosphorus_kg_ha: 18, potassium_kg_ha: 280, organic_carbon_percent: 0.55, fertility_rating: 'Medium' }, 'en');
  assert.equal(soil.evidenceType, 'ACTUAL_OBSERVATION');
  assert.match(soil.metrics[1].value, /220 kg\/ha/);

  const fert = formatFertilizerResult({ crop: 'Wheat', area_acres: 3, total_urea_bags: 4.5, total_dap_bags: 2.0, total_mop_bags: 1.0, estimated_cost_inr: 3805 }, { crop: 'Wheat', farm_area_acres: 3 }, 'en');
  assert.match(fert.metrics[0].value, /4\.5 bags/);
  assert.equal(fert.metrics[3].value, '₹3,805');

  const cropRec = formatCropRecommendationResult({
    model_version: 'RandomForestClassifier v2.1 (crop_recommender.joblib)',
    recommended_crops: [{ crop_name: 'Rice', suitability_score: 0.94, season: 'Kharif', water_requirement: 'High', potential_yield_quintals_per_acre: 22.5, reasons: ['Good rainfall'] }],
  }, { soil_ph: 6.8 }, 'en');
  assert.equal(cropRec.evidenceType, 'AI_PREDICTION');
  assert.equal(cropRec.confidence.percent, 94);

  const mandi = formatPriceForecastResult({
    commodity: 'Wheat',
    market: 'Karnal',
    forecast_horizon_days: 15,
    model_name: 'CACP MSP Reference & Per-Commodity Seasonal Baseline (Pooled ML Deprecated)',
    forecasts: [
      { forecast_date: '2026-12-08', predicted_modal_price: 2280, confidence_interval_low: 2260, confidence_interval_high: 2300 },
      { forecast_date: '2026-12-22', predicted_modal_price: 2310, confidence_interval_low: 2240, confidence_interval_high: 2380 },
    ],
  }, 'en');
  assert.match(mandi.limitations, /NEVER guarantees/i);

  const econ = formatEconomicsResult({ total_cost_inr: 45000, total_expected_revenue_inr: 120000, net_profit_loss_inr: 75000, break_even_price_per_quintal_inr: 900, roi_percentage: 166.7 }, {}, 'en');
  assert.match(econ.title, /₹75,000/);

  const lab = formatResearchLabMetrics({ title: 'Soil RF', model_architecture: 'RandomForest', metrics: { accuracy: 0.94, precision: 0.944, recall: 0.94, f1_score: 0.939, mae: 1.23 } }, 'en');
  assert.match(lab.simpleExplanation, /Out of 100 test cases/);
  assert.match(lab.simpleExplanation, /MAE/);

  // Severity, Pest, Weed, Nutrient
  assert.equal(formatSeverityResult({ affected_area_percentage: 6.8, healthy_area_percentage: 93.2, severity_grade: 'Mild' }, 'Rice', 'en').riskLevel, 'Low');
  assert.equal(formatPestResult({ pest_name: 'Yellow Stem Borer', risk_level: 'High', confidence: 0.85 }, 'Rice', 'en').riskLevel, 'High');
  assert.equal(formatWeedResult({ weed_name: 'Phalaris minor', weed_type: 'Grassy', density: 'Dense' }, 'Wheat', 'en').riskLevel, 'High');
  assert.equal(formatNutrientResult({ primary_deficiency: 'Nitrogen (N) Deficiency', confidence: 0.91 }, 'Wheat', 'en').metrics[0].value, 'Wheat');
});

test('Missing, null, or invalid API responses degrade safely without crashing or fabricating results', () => {
  for (const res of [
    formatDiseaseResult(null, 'Rice', 'en'),
    formatSeverityResult({}, 'Rice', 'hi'),
    formatCropRecommendationResult({ recommended_crops: [] }, {}, 'en'),
    formatYieldPredictionResult(null, {}, 'hi'),
    formatIrrigationResult(undefined, {}, 'en'),
    formatSatelliteResult({}, 'en'),
    formatPriceForecastResult({ forecasts: [] }, 'hi'),
    formatDigitalTwinResult(null, {}, 'en'),
    formatOCRResult({}, 'en'),
    formatErrorExplanation('502 Bad Gateway stack trace...', 'Weather', 'hi'),
  ]) {
    assert.equal(res.evidenceType, 'UNAVAILABLE');
    assert.equal(res.confidence, null);
    assert.ok(res.recommendedActions.length >= 1);
    assert.ok(res.simpleExplanation.length > 10);
  }
});
