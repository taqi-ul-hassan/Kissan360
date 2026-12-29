import json
from pathlib import Path
from artifacts import verify_data, save, version
from sklearn.tree import DecisionTreeClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.metrics import classification_report
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, confusion_matrix, mean_absolute_error, mean_squared_error, r2_score

root = Path(__file__).resolve().parent
data = root.parent / "datasets"
out = root / "models"
out.mkdir(exist_ok=True)
hashes = verify_data()
print("Evaluating classifier candidates", flush=True)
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

report["classifier"]["perClass"] = classification_report(yt,pred,output_dict=True,zero_division=0)
report["classifier"]["cvCandidates"] = {
    "tree":cross_val_score(DecisionTreeClassifier(random_state=42),x,y,cv=3).tolist(),
    "logistic":cross_val_score(make_pipeline(StandardScaler(),LogisticRegression(max_iter=1000)),x,y,cv=3).tolist(),
    "forest":report["classifier"]["cvAccuracy"]}
print("Evaluating yields",flush=True)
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
def evaluate(actual, estimates):
    return dict(mae=mean_absolute_error(actual,estimates),
                rmse=float(np.sqrt(mean_squared_error(actual,estimates))),
                r2=r2_score(actual,estimates))

test = frame[~train].copy()
test["forest"] = prediction
history = frame[train].sort_values("Year").groupby("crop")
test["mean"] = base
test["last"] = test.crop.map(history.value.last())
test["recent"] = test.crop.map(history.value.apply(lambda series:series.tail(3).mean()))
report["regressor"]["temporal"] = {
    key:{name:evaluate(group.value,group[name]) for name in ("forest","mean","last","recent")}
    for key,group in [("overall",test),*test.groupby("crop")]}
report["regressor"]["withinCropR2"] = float(1-((test.value-test.forest)**2).sum()/((test.value-test.groupby("crop").value.transform("mean"))**2).sum())
report["coverage"] = {name:dict(classification=name in classifier.classes_,yieldSupported=name in set(frame.crop)) for name in "Wheat Rice Maize Cotton Sugarcane Potato Mustard Chickpea Sunflower Tomato Onion".split()}
report["sources"] = ["Kaggle • augmented India crop labels","FAO via OWID • Pakistan national yields 1961–2024"]
report["hashes"] = hashes
report["limitations"] = "Experimental Indian classifier. National Pakistani yield estimates only. Future years use historical levels. Pooled R² reflects crop differences."
for name, metrics in report.items():
    if isinstance(metrics,dict):
        print(name,{k:v for k,v in metrics.items() if not isinstance(v,(list,dict))})
(root / "evaluation.json").write_text(json.dumps(report,indent=2))
(root / "importance.md").write_text("# Relative impurity reduction\n"+"".join(
    f"\n## {k}\n\n```\n"+"".join(f"{key:14} {v:6.2%} {'#'*max(1,round(65*v))}\n" for key,v in report[k]["importance"].items())+"```\n" for k in ("classifier","regressor")))
reg.fit(features,frame.value)
save((classifier,reg,x.min().to_dict(),x.max().to_dict(),report))
