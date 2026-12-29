# Kissan360 data register

Run from ml-service on Python 3.12 in a clean virtual environment.

```sh
python -m pip install -r requirements.txt
python ../datasets/acquire.py
python train.py
python -m unittest
python -m uvicorn main:app --port 8000
```

The acquisition script verifies SHA-256 hashes of the original downloads. If upstream data changes, review the new license, schema, years and metrics before updating the pinned hashes and version. Keep the original files privately for reproducibility. No demonstration prices, farm records or synthetic local observations enter either model.

## Classification

[Atharva Ingle, Crop Recommendation Dataset](https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset), listed under Apache 2.0. Augmented Indian data with 2,200 records covering 22 crop labels. N/P/K are provider-defined soil ratios, temperature in °C, humidity in %, pH dimensionless and rainfall in mm. Rainfall period and laboratory measurement conventions are uncertain. Do not substitute daily forecast precipitation or fertilizer application rates. No district or time identifiers exist for blocked validation. No claim of local validity or calibrated probabilities is justified.

The classifier drops incomplete and duplicate rows. An 80/20 stratified split with seed 42 holds out the test set. Three-fold cross-validation uses only the training partition. Precision, recall and F1 use macro averaging. The confusion matrix uses the listed label order, actual classes in rows. A training majority classifier provides the comparison. The service rejects missing fields and out-of-range values. It returns vote scores for the full label set. Non-covered crops require separate rules.

## Yield

[FAO via Our World in Data, key crop yields](https://ourworldindata.org/grapher/key-crop-yields), subject to [FAO statistical database terms](https://www.fao.org/contact-us/terms/en/) and OWID attribution. The script retains Pakistan national wheat, rice, maize and potato records for 1961–2024. One row represents one crop-year after reshaping. Tonnes per hectare become kg per acre by multiplying by 1000 and dividing by 2.47105381. Duplicate, missing and nonpositive values are excluded. One-hot crop identity and year predict national yield, with no current production or harvested area used as predictors.

Training through 2019 precedes testing on 2020–24. MAE and RMSE are kg per acre. The benchmark predicts each crop's training mean. Pooled R² is affected by differences between crops. The deployed regressor is refit on all years. Forests do not extrapolate trends, so predictions after 2024 reflect the latest historical regime. These are experimental national estimates, unsuitable for parcel-level guarantees.

## Operation

Both forests have 100 trees with fixed seed 42. See [evaluation](../ml-service/evaluation.json) for measured sample counts and metrics and [importance](../ml-service/importance.md) for descriptive feature weights. The independent risk endpoint flags temperature at or above 40°C or at or below 3°C, daily rainfall of at least 35 mm and low water supply. Zero, one and two or more flags yield low, moderate and high indicative risk respectively. These illustrative thresholds are unvalidated.

Keep port 8000 internal in deployment. Store models/rf-1.joblib on a private persistent volume, writable only by trusted training operators. Joblib loading can execute code. Never accept uploaded model files. Restart after training and check /health for trained=true. Without the artifact, prediction routes return 503 except for risk rules. FastAPI serves /docs and /openapi.json.
