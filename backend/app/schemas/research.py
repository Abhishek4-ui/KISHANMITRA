from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class DatasetCreate(BaseModel):
    name: str = Field(..., min_length=3)
    category: str  # Disease Vision, Pest Detection, Soil & Yield, Mandi Price, Satellite
    description: str
    license_type: str = "CC-BY-4.0"  # ICAR Open Data, CC-BY-4.0, MIT, Research Only
    source_organization: str
    num_samples: int
    data_format: str = "CSV"  # CSV, Excel, Image ZIP, GeoTIFF, JSON
    feature_columns: List[str] = []
    dataset_version: str = "1.0.0"
    raw_data_preview: Optional[List[Dict[str, Any]]] = None
    file_path: Optional[str] = None

class DatasetResponse(DatasetCreate):
    id: str
    farmer_id: str
    is_verified: bool = True
    anonymized: bool = True
    created_at: str

class DataPreprocessingRequest(BaseModel):
    dataset_id: str
    imputation_strategy: str = "median"  # mean, median, mode, knn, drop
    remove_outliers_iqr: bool = True
    feature_scaling: str = "standard"  # standard, minmax, robust, none
    encode_categorical: bool = True
    target_column: Optional[str] = "yield_qtl_ha"

class ImageAugmentationRequest(BaseModel):
    dataset_id: str
    crop_name: str
    rotation_range_deg: int = 25
    horizontal_flip: bool = True
    vertical_flip: bool = True
    brightness_jitter: float = 0.2
    target_sample_size: int = 500

class EDARequest(BaseModel):
    dataset_id: str
    selected_features: List[str] = []

class ExperimentCreate(BaseModel):
    title: str
    dataset_id: str
    model_architecture: str  # Random Forest, XGBoost, CatBoost, Logistic Regression, SVM, KNN, CNN, ResNet50, EfficientNet, MobileNet, YOLOv8, U-Net, LSTM, ARIMA/SARIMA
    hyperparameters: Dict[str, Any]
    target_metric: str = "accuracy"
    notes: Optional[str] = None

class ExperimentResponse(ExperimentCreate):
    id: str
    farmer_id: str
    status: str  # QUEUED, TRAINING, COMPLETED, FAILED
    epochs_completed: int = 0
    metrics: Dict[str, float] = {}  # accuracy, f1_score, precision, recall, mae, rmse, r2, mape
    confusion_matrix: Optional[List[List[int]]] = None
    feature_importance: Optional[Dict[str, float]] = None
    artifact_path: Optional[str] = None
    model_size_bytes: Optional[int] = None
    created_at: str
    completed_at: Optional[str] = None

class ExplainabilityResponse(BaseModel):
    experiment_id: str
    method: str  # SHAP or Grad-CAM
    summary_plot_type: str
    feature_attributions: Dict[str, float]
    top_influential_factors: List[str]
    gradcam_heatmaps: Optional[List[str]] = None

class ModelPromotionRequestCreate(BaseModel):
    experiment_id: str
    model_name: str
    target_module: str  # crop_disease, yield_prediction, mandi_forecast, crop_recommendation
    version_tag: str
    changelog: str
    evaluation_summary: Dict[str, float]

class ModelPromotionResponse(ModelPromotionRequestCreate):
    id: str
    farmer_id: str
    status: str = "DEPLOYED_ACTIVE"
    admin_feedback: Optional[str] = "Automatically deployed for farmer's private workflow."
    created_at: str

class ResearchNoteCreate(BaseModel):
    title: str
    category: str = "Experiment Observations"
    content: str
    tags: List[str] = ["soil", "yield", "rabi-2026"]
