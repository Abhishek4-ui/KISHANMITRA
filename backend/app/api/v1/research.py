"""
KishanMitra AI/ML Research Lab Endpoints — Integrated directly inside Farmer Account.
All operations are executed under the FARMER role with private tenant ownership.
"""

from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, status, Query, UploadFile, File, Form, HTTPException
from backend.app.schemas.research import (
    DatasetCreate, DatasetResponse,
    ExperimentCreate, ExperimentResponse,
    DataPreprocessingRequest, ImageAugmentationRequest,
    EDARequest, ExplainabilityResponse,
    ResearchNoteCreate
)
from backend.app.services.research_service import research_service
from ai_engine.registry.model_registry import model_registry_service
from backend.app.security.deps import require_farmer, get_current_user

router = APIRouter(prefix="/research", tags=["My AI/ML Research Lab"])

@router.get("/datasets", response_model=List[DatasetResponse])
async def list_datasets(user=Depends(require_farmer)):
    """Lists registered research datasets (ICAR benchmarks + farmer's private datasets)."""
    return await research_service.list_datasets(farmer_id=str(user["_id"]))

@router.post("/datasets", response_model=DatasetResponse, status_code=status.HTTP_201_CREATED)
async def register_dataset(data: DatasetCreate, user=Depends(require_farmer)):
    """Uploads and registers a new private research dataset with license tracking."""
    return await research_service.register_dataset(str(user["_id"]), data)


def _parse_xlsx_bytes(raw_bytes: bytes):
    """Parses first worksheet of a real .xlsx archive using stdlib zipfile + ElementTree."""
    import io, zipfile, xml.etree.ElementTree as ET
    try:
        zf = zipfile.ZipFile(io.BytesIO(raw_bytes))
    except Exception:
        raise HTTPException(status_code=400, detail="Uploaded Excel (.xlsx) file is corrupted or not a valid workbook.")
    with zf:
        names = zf.namelist()
        sheet_candidates = [n for n in names if n.startswith("xl/worksheets/sheet") and n.endswith(".xml")]
        if not sheet_candidates:
            raise HTTPException(status_code=400, detail="Uploaded Excel (.xlsx) workbook has no readable worksheets.")
        shared_strings = []
        if "xl/sharedStrings.xml" in names:
            ss_root = ET.fromstring(zf.read("xl/sharedStrings.xml"))
            for si in ss_root.iter():
                if si.tag.endswith("}si") or si.tag == "si":
                    parts = [t.text or "" for t in si.iter() if t.tag.endswith("}t") or t.tag == "t"]
                    shared_strings.append("".join(parts))
        sheet_root = ET.fromstring(zf.read(sorted(sheet_candidates)[0]))
        rows = []
        for row_el in sheet_root.iter():
            if row_el.tag.endswith("}row") or row_el.tag == "row":
                vals = []
                for c in row_el:
                    if not (c.tag.endswith("}c") or c.tag == "c"):
                        continue
                    ctype = c.attrib.get("t", "")
                    v_el = next((ch for ch in c if ch.tag.endswith("}v") or ch.tag == "v"), None)
                    is_el = next((ch for ch in c if ch.tag.endswith("}is") or ch.tag == "is"), None)
                    if ctype == "s" and v_el is not None and v_el.text and v_el.text.isdigit():
                        idx = int(v_el.text)
                        vals.append(shared_strings[idx] if idx < len(shared_strings) else "")
                    elif ctype == "inlineStr" and is_el is not None:
                        vals.append("".join(t.text or "" for t in is_el.iter() if t.tag.endswith("}t") or t.tag == "t"))
                    elif v_el is not None and v_el.text is not None:
                        vals.append(v_el.text)
                    else:
                        vals.append("")
                if any(str(x).strip() for x in vals):
                    rows.append(vals)
        if len(rows) < 2:
            raise HTTPException(status_code=400, detail="Excel file must contain a header row and at least one data row.")
        headers = [str(h).strip() or f"col_{i+1}" for i, h in enumerate(rows[0])]
        preview = [dict(zip(headers, r)) for r in rows[1:6]]
        return headers, len(rows) - 1, preview


@router.post("/datasets/upload", response_model=DatasetResponse, status_code=status.HTTP_201_CREATED)
async def upload_dataset_file(
    file: UploadFile = File(...),
    name: Optional[str] = Form(default=None),
    category: str = Form(default="Soil & Yield"),
    description: Optional[str] = Form(default=None),
    user=Depends(require_farmer),
):
    """
    Validates, parses, stores, and registers an uploaded CSV, JSON, or Excel (.xlsx) dataset
    strictly inside the authenticated farmer's private workspace.
    """
    import os, io, csv, json, uuid

    MAX_BYTES = 10 * 1024 * 1024
    ALLOWED_EXTS = {"csv", "json", "xlsx"}

    raw_filename = (file.filename or "").strip()
    if not raw_filename or ".." in raw_filename or "/" in raw_filename or "\\" in raw_filename:
        raise HTTPException(status_code=400, detail="Invalid dataset filename.")

    ext = raw_filename.rsplit(".", 1)[-1].lower() if "." in raw_filename else ""
    if ext not in ALLOWED_EXTS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '.{ext}'. Allowed dataset formats: CSV, XLSX, JSON."
        )

    raw_bytes = await file.read()
    if not raw_bytes or len(raw_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded dataset file is empty (0 bytes).")
    if len(raw_bytes) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="Uploaded dataset exceeds the 10 MB maximum file size limit.")

    head_low = raw_bytes[:256].lower()
    if any(sig in head_low for sig in (b"<?php", b"<script", b"#!/bin/", b"mz\x90\x00")):
        raise HTTPException(status_code=400, detail="Executable or malicious content detected in uploaded file.")

    # Parse actual structure
    if ext == "csv":
        try:
            text = raw_bytes.decode("utf-8-sig")
        except UnicodeDecodeError:
            raise HTTPException(status_code=400, detail="CSV file is not valid UTF-8 text or appears corrupted.")
        reader = csv.DictReader(io.StringIO(text))
        headers = [h.strip() for h in (reader.fieldnames or []) if h and h.strip()]
        if not headers:
            raise HTTPException(status_code=400, detail="CSV file is missing a valid header row.")
        rows = [r for r in reader if any((v or "").strip() for v in r.values())]
        if not rows:
            raise HTTPException(status_code=400, detail="CSV file contains headers but 0 data rows.")
        num_samples = len(rows)
        preview = rows[:5]
    elif ext == "json":
        try:
            parsed = json.loads(raw_bytes.decode("utf-8-sig"))
        except Exception:
            raise HTTPException(status_code=400, detail="JSON file is malformed or corrupted.")
        if isinstance(parsed, dict) and isinstance(parsed.get("records"), list):
            records = parsed["records"]
        elif isinstance(parsed, list):
            records = parsed
        elif isinstance(parsed, dict):
            records = [parsed]
        else:
            raise HTTPException(status_code=400, detail="JSON dataset must be an array of objects or an object.")
        if not records or not isinstance(records[0], dict):
            raise HTTPException(status_code=400, detail="JSON dataset contains no structured object records.")
        headers = [str(k) for k in records[0].keys()]
        num_samples = len(records)
        preview = records[:5]
    else:  # xlsx
        headers, num_samples, preview = _parse_xlsx_bytes(raw_bytes)

    # Persist validated file safely inside private farmer storage
    datasets_dir = os.path.abspath("storage/datasets")
    os.makedirs(datasets_dir, exist_ok=True)
    safe_tag = uuid.uuid4().hex[:8]
    saved_path = os.path.join(datasets_dir, f"{str(user['_id'])}_{safe_tag}.{ext}")
    with open(saved_path, "wb") as fh:
        fh.write(raw_bytes)

    ds_name = (name or raw_filename.rsplit(".", 1)[0]).strip()
    ds_desc = (description or f"Uploaded file: {raw_filename} ({round(len(raw_bytes)/1024, 1)} KB, {num_samples} rows, {len(headers)} columns)").strip()

    payload = DatasetCreate(
        name=ds_name,
        category=category,
        description=ds_desc,
        source_organization="Private Farm Field Trials",
        license_type="Private / Owner Only",
        num_samples=num_samples,
        data_format=ext.upper(),
        feature_columns=headers[:50],
        raw_data_preview=preview,
        file_path=saved_path,
    )
    return await research_service.register_dataset(str(user["_id"]), payload)

@router.post("/preprocessing/clean")
async def preprocess_dataset(data: DataPreprocessingRequest, user=Depends(require_farmer)):
    """Applies missing value imputation, outlier pruning, and scaling."""
    return await research_service.preprocess_dataset(str(user["_id"]), data)

@router.post("/preprocessing/augment")
async def augment_images(data: ImageAugmentationRequest, user=Depends(require_farmer)):
    """Generates computer vision augmentations for leaf disease image datasets."""
    return await research_service.augment_images(str(user["_id"]), data)

@router.post("/eda/summary")
async def run_eda(data: EDARequest, user=Depends(require_farmer)):
    """Calculates distribution metrics, skewness, and Pearson correlation matrices."""
    return await research_service.run_eda(str(user["_id"]), data)

@router.get("/experiments", response_model=List[ExperimentResponse])
async def list_experiments(user=Depends(require_farmer)):
    """Lists completed and active model training experiment runs for current farmer."""
    return await research_service.list_experiments(str(user["_id"]))

@router.post("/experiments/train", response_model=ExperimentResponse, status_code=status.HTTP_201_CREATED)
async def run_training_experiment(data: ExperimentCreate, user=Depends(require_farmer)):
    """
    Executes a controlled, reproducible ML/DL model training pipeline.
    Supports Random Forest, XGBoost, CatBoost, Logistic Regression, SVM, KNN,
    CNN, ResNet-50, EfficientNet, MobileNet, YOLOv8, U-Net, LSTM, ARIMA/SARIMA.
    """
    return await research_service.run_training_experiment(str(user["_id"]), data)

@router.get("/experiments/{experiment_id}/explainability", response_model=ExplainabilityResponse)
async def get_explainability(experiment_id: str, user=Depends(require_farmer)):
    """Generates SHAP feature attributions and Grad-CAM visual heatmaps."""
    return await research_service.get_explainability(str(user["_id"]), experiment_id)

@router.get("/experiments/{experiment_id}/artifact")
async def download_model_artifact(experiment_id: str, user=Depends(require_farmer)):
    """Downloads the serialized .joblib model artifact owned by the authenticated farmer."""
    import os
    from fastapi.responses import FileResponse
    from fastapi import HTTPException
    
    models_dir = os.path.abspath("storage/models")
    artifact_filename = f"{str(user['_id'])}_{experiment_id}.joblib"
    artifact_path = os.path.join(models_dir, artifact_filename)

    if not os.path.exists(artifact_path):
        raise HTTPException(status_code=404, detail="Model artifact not found or access unauthorized.")

    return FileResponse(
        path=artifact_path,
        filename=f"kishanmitra_model_{experiment_id}.joblib",
        media_type="application/octet-stream"
    )

@router.post("/experiments/{experiment_id}/predict")
async def predict_with_saved_artifact(
    experiment_id: str,
    payload: Dict[str, Any],
    user=Depends(require_farmer)
):
    """
    Reloads the saved model artifact for the experiment, validates private farmer ownership,
    and runs genuine inference on provided input features.
    """
    input_features = payload.get("features", [])
    if not input_features or not isinstance(input_features, list):
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Missing or invalid 'features' list in request payload.")

    return await research_service.predict_with_artifact(
        farmer_id=str(user["_id"]),
        experiment_id=experiment_id,
        input_features=input_features
    )

@router.post("/notes", status_code=status.HTTP_201_CREATED)
async def add_research_note(data: ResearchNoteCreate, user=Depends(require_farmer)):
    """Saves private research observations and agronomic findings."""
    return await research_service.add_research_note(str(user["_id"]), data)

@router.get("/notes")
async def list_research_notes(user=Depends(require_farmer)):
    """Lists farmer's private research notes."""
    return await research_service.list_research_notes(str(user["_id"]))

@router.get("/models/registry")
async def get_model_registry(user=Depends(require_farmer)):
    """Views catalog of active AI models, architectures, licenses, and versions."""
    return model_registry_service.get_all_models()

@router.get("/catalog")
async def get_full_dataset_catalog(user=Depends(require_farmer)):
    """Returns the comprehensive dataset catalog with licenses, file sizes, and SHA-256 checksums."""
    import json
    from pathlib import Path
    catalog_path = Path(__file__).resolve().parents[4] / "data" / "registry" / "dataset_catalog.json"
    if catalog_path.exists():
        with open(catalog_path, "r") as f:
            return json.load(f)
    return {"catalog": [], "total_datasets": 0}

@router.get("/quality-reports")
async def list_quality_reports(user=Depends(require_farmer)):
    """Returns all data quality reports generated by the Data Quality Engine."""
    import json
    from pathlib import Path
    reports_dir = Path(__file__).resolve().parents[4] / "data" / "metadata" / "quality_reports"
    reports = []
    if reports_dir.exists():
        for r_file in reports_dir.glob("*.json"):
            try:
                with open(r_file, "r") as f:
                    reports.append(json.load(f))
            except Exception:
                pass
    return {"reports": reports, "total_audited": len(reports)}
