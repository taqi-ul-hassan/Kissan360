import json
from pathlib import Path
import joblib
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, confusion_matrix, mean_absolute_error, mean_squared_error, r2_score

root = Path(__file__).resolve().parent
data = root.parent / "datasets"
out = root / "models"
out.mkdir(exist_ok=True)
version = "rf-1"
crop = pd.read_csv(data / "crop.zip").drop_duplicates().dropna()
y = crop.pop("label").str.title()
x, xt, y, yt = train_test_split(crop, y, random_state=42, stratify=y, test_size=.2)
classifier = RandomForestClassifier(n_estimators=100, random_state=42).fit(x,y)
pred = classifier.predict(xt)
precision, recall, f1, _ = precision_recall_fscore_support(yt,pred,average="macro")
report = dict(version=version, classifier=dict(records=len(crop), test=len(yt),
    accuracy=accuracy_score(yt,pred), precision=precision, recall=recall, f1=f1,
    majorityAccuracy=accuracy_score(yt,[y.mode()[0]]*len(yt)),
    cvAccuracy=cross_val_score(classifier,x,y,cv=3).tolist(),
    labels=classifier.classes_.tolist(), confusion=confusion_matrix(yt,pred).tolist(),
    importance=dict(zip(x.columns,classifier.feature_importances_))))

raw = pd.read_csv(data / "yields.csv")
frame = raw.loc[raw.Code=="PAK",["Year","Wheat","Rice","Maize","Potatoes"]].rename(columns={"Potatoes":"Potato"})
frame = frame.melt(id_vars="Year",var_name="crop").drop_duplicates().dropna()
frame = frame[frame.value>0]
frame.value *= 1000 / 2.47105381
train = frame.Year <= 2019
features = pd.get_dummies(frame[["Year","crop"]],dtype=float)
reg = RandomForestRegressor(random_state=42).fit(features[train],frame.value[train])
truth = frame.value[~train]
prediction = reg.predict(features[~train])
base = frame.crop[~train].map(frame[train].groupby("crop").value.mean())
report["regressor"] = dict(records=len(frame),test=len(truth), firstYear=int(frame.Year.min()), lastYear=int(frame.Year.max()),
    mae=mean_absolute_error(truth,prediction),rmse=np.sqrt(mean_squared_error(truth,prediction)),
    r2=r2_score(truth,prediction),cropMeanMAE=mean_absolute_error(truth,base),
    importance=dict(zip(features.columns,reg.feature_importances_)))
for name, metrics in report.items():
    if isinstance(metrics,dict):
        print(name,{k:v for k,v in metrics.items() if not isinstance(v,(list,dict))})
(root / "evaluation.json").write_text(json.dumps(report,indent=2))
(root / "importance.md").write_text("# Relative impurity reduction\n"+"".join(
    f"\n## {k}\n\n```\n"+"".join(f"{key:14} {v:6.2%} {'#'*max(1,round(65*v))}\n" for key,v in report[k]["importance"].items())+"```\n" for k in ("classifier","regressor")))
reg.fit(features,frame.value)
joblib.dump((classifier,reg,crop.min().to_dict(),crop.max().to_dict(),report),out/"rf-1.joblib")
