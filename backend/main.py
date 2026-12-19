"""
Optional, non-sensitive FastAPI service for Kadan Kavalan AI.

IMPORTANT:
- This backend is COMPLETELY OPTIONAL. The core fraud-detection pipeline
  runs 100% on the user's device inside the PWA.
- Never submit private SMS messages, screenshots, loan documents, URLs,
  or voice recordings to this server.
- Endpoints serve only public, non-sensitive metadata: signed rule-release
  manifests, model evaluation reports, and model metadata.
"""

from datetime import datetime, timezone
import json
import logging
import os
from pathlib import Path
from typing import Any

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

APP_ENV = os.getenv("APP_ENV", "development").lower()
IS_PROD = APP_ENV == "production"
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO").upper()

logging.basicConfig(
    level=getattr(logging, LOG_LEVEL, logging.INFO),
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)
logger = logging.getLogger("kadan-kavalan-api")

_default_origins = "http://localhost:5173,http://127.0.0.1:5173"
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", _default_origins).split(",")
    if origin.strip()
]

ROOT = Path(__file__).resolve().parents[1]
EVAL_REPORT_PATH = ROOT / "docs" / "model_evaluation_report.json"
MODEL_META_PATH = ROOT / "public" / "models" / "scam_classifier_v1.json"

app = FastAPI(
    title="Kadan Kavalan AI — Optional Metadata Service",
    description="Non-sensitive endpoints for ruleset release metadata and model evaluation reports.",
    version="1.0.0",
    debug=False,
    docs_url=None if IS_PROD else "/docs",
    redoc_url=None if IS_PROD else "/redoc",
    openapi_url=None if IS_PROD else "/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET"],
    allow_headers=["Accept", "Content-Type"],
)


@app.exception_handler(Exception)
async def safe_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.error("Unhandled error on path=%s type=%s", request.url.path, type(exc).__name__)
    return JSONResponse(status_code=500, content={"error": "Internal server error"})


@app.get("/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "service": "kadan-kavalan-optional-metadata-api",
        "environment": APP_ENV,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "privacyNotice": "Core detection runs 100% on-device. This API never processes private SMS or screenshots.",
    }


@app.get("/api/v1/ruleset/latest")
def get_latest_ruleset_manifest() -> dict[str, Any]:
    return {
        "version": "2026.12.1-syn",
        "releasedAt": "2026-12-01",
        "algorithm": "Ed25519",
        "signatureStatus": "DEMO_UNSIGNED_SNAPSHOT",
        "note": "Production deployments must verify bundle signatures against a pinned public key.",
    }


@app.get("/api/v1/model/evaluation")
def get_model_evaluation() -> JSONResponse:
    if EVAL_REPORT_PATH.exists():
        return JSONResponse(content=json.loads(EVAL_REPORT_PATH.read_text(encoding="utf-8")))
    return JSONResponse(status_code=404, content={"error": "Evaluation report not generated yet."})


@app.get("/api/v1/model/info")
def get_model_info() -> JSONResponse:
    if MODEL_META_PATH.exists():
        data = json.loads(MODEL_META_PATH.read_text(encoding="utf-8"))
        return JSONResponse(
            content={
                "modelVersion": data.get("modelVersion"),
                "algorithm": data.get("algorithm"),
                "trainedAt": data.get("trainedAt"),
                "vocabSize": len(data.get("vocab", [])),
                "threshold": data.get("threshold"),
                "splitCounts": data.get("splitCounts"),
                "syntheticDataNotice": data.get("syntheticDataNotice"),
            }
        )
    return JSONResponse(status_code=404, content={"error": "Model artifact not found."})
