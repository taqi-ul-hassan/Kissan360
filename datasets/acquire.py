"""Download only pinned public inputs. Inspect changes before updating digests."""
from hashlib import sha256
from pathlib import Path
from urllib.request import urlopen

import os
hashes = {}
for name, url, digest in [
    ("crop.zip", "https://www.kaggle.com/api/v1/datasets/download/atharvaingle/crop-recommendation-dataset", "a98742b6f4ab802c9fbb9b24376f819534afb82f93567a39f979ad5c1c7efd75"),
    ("yields.csv", "https://ourworldindata.org/grapher/key-crop-yields.csv", "9f0fa46745ea37145c4894b3bce70d518e2708babfcd4ecae3110425dcadf6ce")
]:
    hashes[name] = digest
    print("Checking", name, flush=True)
    target = Path(__file__).with_name(name)
    data = target.read_bytes() if target.exists() else urlopen(url, timeout=60).read()
    if sha256(data).hexdigest() != digest:
        raise ValueError(f"Review changed input {name} before training")
    if not target.exists():
        temp = target.with_suffix(f".{os.getpid()}.tmp")
        temp.write_bytes(data)
        temp.replace(target)
