from pathlib import Path
import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, FiniteFloat
from typing import Literal

app = FastAPI(title="Kissan360 experimental predictions")
artifact = Path(__file__).parent / "models/rf-1.joblib"
bundle = joblib.load(artifact) if artifact.is_file() else None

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
    return dict(status="ok", trained=bool(bundle))

@app.get("/models/info")
def info():
    if not bundle:
        raise HTTPException(503,"Train models first")
    return bundle[-1]

@app.post("/predict/crop")
def suggest(soil: Soil):
    version = info()["version"]
    model, _, low, high, _ = bundle
    row = soil.model_dump()
    if any(not low[k] <= v <= high[k] for k,v in row.items()):
        raise HTTPException(422,"Outside training range")
    votes = model.predict_proba(pd.DataFrame([row]))[0]
    return dict(version=version, method="Experimental India classifier",
                scores=dict(sorted(zip(model.classes_,votes),key=lambda item:-item[1])))

@app.post("/predict/yield")
def harvest(request: Harvest):
    report = info()
    model = bundle[1]
    row = {k:int(k=="crop_"+request.crop) for k in model.feature_names_in_}
    row["Year"] = request.year
    return dict(version=report["version"],method="Pakistan national estimate",
                beyondData=request.year>report["regressor"]["lastYear"],
                kgPerAcre=float(model.predict(pd.DataFrame([row]))[0]))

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
