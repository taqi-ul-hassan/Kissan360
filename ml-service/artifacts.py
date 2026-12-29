"""Artifacts are generated locally. Only trusted operators may write models/."""
import hashlib
import json
import os
import runpy
from datetime import datetime, timezone
from pathlib import Path
import joblib
import sklearn
import numpy
import pandas

root = Path(__file__).resolve().parent
out = root / "models"
version = "rf-2"
artifact = out / (version + ".joblib")
manifest = out / (version + ".json")


def environment():
    return dict(version=version, sklearn=sklearn.__version__, numpy=numpy.__version__,
                pandas=pandas.__version__, code=hashlib.sha256((root / "train.py").read_text().rstrip().encode()).hexdigest())


def verify_data():
    return runpy.run_path(str(root.parent / "datasets/acquire.py"))["hashes"]


def save(bundle):
    temp = artifact.with_suffix(f".{os.getpid()}.tmp")
    joblib.dump(bundle, temp, compress=3)
    meta = dict(environment(), digest=hashlib.sha256(temp.read_bytes()).hexdigest(),
                trainedAt=datetime.now(timezone.utc).isoformat())
    temp.replace(artifact)
    temp.write_text(json.dumps(meta))
    temp.replace(manifest)


def load():
    meta = json.loads(manifest.read_text())
    if any(meta.get(k) != v for k,v in environment().items()):
        raise ValueError("Incompatible training version")
    import io
    data = artifact.read_bytes()
    if hashlib.sha256(data).hexdigest() != meta["digest"]:
        raise ValueError("Artifact integrity check failed")
    bundle = joblib.load(io.BytesIO(data))
    bundle[-1].update(trainedAt=meta["trainedAt"], trained=True, status="ready", mode="Hybrid")
    return bundle
