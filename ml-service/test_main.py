import unittest
from fastapi.testclient import TestClient
from main import app

class TestService(unittest.TestCase):
    def test_predictions(self):
        with TestClient(app) as api:
            self.assertTrue(api.get("/health").json()["trained"])
            soil=dict(N=90,P=42,K=43,ph=6.5,rainfall=202,temperature=21,humidity=82)
            scores=api.post("/predict/crop",json=soil).json()["scores"]
            self.assertAlmostEqual(sum(scores.values()),1)
            del soil["N"]
            self.assertEqual(api.post("/predict/crop",json=soil).status_code,422)
            self.assertGreater(api.post("/predict/yield",json=dict(crop="Wheat",year=2026)).json()["kgPerAcre"],0)
            self.assertEqual(api.post("/predict/yield",json=dict(crop="Unknown",year=2026)).status_code,422)
            self.assertEqual(api.post("/predict/risk",json=dict(temperature=42,rainfall=40,water="low")).json()["risk"],"High")
