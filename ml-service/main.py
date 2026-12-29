from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, FiniteFloat
from typing import Literal

import pandas as pd
import asyncio
import logging
import subprocess
import sys
from contextlib import asynccontextmanager
from artifacts import load, root

bundle = None
status = "checking"

def initialize():
    global bundle, status
    try:
        try:
            bundle = load()
        except Exception as error:
            logging.warning("Starting local training: %s", error)
            status = "training"
            subprocess.run([sys.executable, str(root / "train.py")], check=True, timeout=600)
            bundle = load()
        status = "ready"
    except Exception:
        logging.exception("Training failed. Rule estimates remain available.")
        status = "failed"

@asynccontextmanager
async def lifespan(app):
    task = asyncio.create_task(asyncio.to_thread(initialize))
    yield
    await task

app = FastAPI(title="Kissan360 experimental predictions", lifespan=lifespan)

class Soil(BaseModel):
    N: FiniteFloat
    P: FiniteFloat
    K: FiniteFloat
    temperature: FiniteFloat
    humidity: FiniteFloat
    ph: FiniteFloat
    rainfall: FiniteFloat

class Harvest(BaseModel):
    crop: Literal["Wheat","Rice","Maize","Potato"]
    year: int = Field(ge=1961, le=2030)

class Weather(BaseModel):
    temperature: FiniteFloat
    rainfall: FiniteFloat = Field(ge=0)
    water: str

@app.get("/health")
def health():
    return dict(status="ok", training=status, trained=bool(bundle))

@app.get("/models/info")
def info():
    return bundle[-1] if bundle else dict(status=status, trained=False, mode="Rules")

def require_model():
    if not bundle:
        raise HTTPException(503,"Train models first")
    return bundle[-1]

@app.post("/predict/crop")
def suggest(soil: Soil):
    version = require_model()["version"]
    model, _, low, high, _ = bundle
    row = soil.model_dump()
    if any(not low[k] <= v <= high[k] for k,v in row.items()):
        raise HTTPException(422,"Outside training range")
    votes = model.predict_proba(pd.DataFrame([row], columns=model.feature_names_in_))[0]
    return dict(version=version, method="Experimental India classifier",
                scores=dict(sorted(zip(model.classes_,votes),key=lambda item:-item[1])))

@app.post("/predict/yield")
def harvest(request: Harvest):
    report = require_model()
    model = bundle[1]
    row = {k:int(k=="crop_"+request.crop) for k in model.feature_names_in_}
    row["Year"] = request.year
    return dict(version=report["version"],method="Pakistan national estimate",
                beyondData=request.year>report["regressor"]["lastYear"],
                kgPerAcre=float(model.predict(pd.DataFrame([row], columns=model.feature_names_in_))[0]))

@app.post("/predict/risk")
def risk(w: Weather):
    warnings=[]
    if w.temperature >= 40 or w.temperature <= 3:
        warnings.append("Extreme temperature")
    if w.rainfall >= 35:
        warnings.append("Heavy daily rainfall")
    if w.water.lower() in {"low","limited","scarce"}:
        warnings.append("Water shortage")
    return dict(method="Illustrative rules", warnings=warnings,
                risk=["Low","Moderate","High"][min(len(warnings),2)])
