import unittest
from fastapi.testclient import TestClient
from main import app
import time

class TestService(unittest.TestCase):
    def test_predictions(self):
        with TestClient(app) as api:
            for _ in range(120):
                if api.get("/health").json()["trained"]:
                    break
                time.sleep(0.5)
            self.assertTrue(api.get("/health").json()["trained"])
            soil=dict(N=90,P=42,K=43,ph=6.5,rainfall=202,temperature=21,humidity=82)
            scores=api.post("/predict/crop",json=soil).json()["scores"]
            self.assertAlmostEqual(sum(scores.values()),1)
            del soil["N"]
            self.assertEqual(api.post("/predict/crop",json=soil).status_code,422)
            self.assertTrue(api.post("/predict/yield",json=dict(crop="Rice",year=2027)).json()["beyondData"])
            self.assertFalse(api.get("/models/info").json()["coverage"]["Wheat"]["classification"])
            self.assertGreater(api.post("/predict/yield",json=dict(crop="Wheat",year=2026)).json()["kgPerAcre"],0)
            self.assertEqual(api.post("/predict/yield",json=dict(crop="Unknown",year=2026)).status_code,422)
            self.assertEqual(api.post("/predict/risk",json=dict(temperature=42,rainfall=40,water="low")).json()["risk"],"High")
