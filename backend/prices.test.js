import test from "node:test";
import assert from "node:assert/strict";
import { pricesForFarm } from "./resources.js";

test("planning uses the latest district quote for each crop", async () => {
  const db = {
    price: {
      findMany: async (query) => {
        assert.deepEqual(query.where, {
          market: { equals: "Lahore", mode: "insensitive" },
          date: { lte: "2026-12-29" },
        });
        assert.equal(query.orderBy[0].date, "desc");
        return [
          {
            crop: "Wheat",
            price: "99.25",
            market: "Lahore",
            date: "2026-12-28",
            source: "demo",
          },
          {
            crop: "wheat",
            price: "88",
            market: "Lahore",
            date: "2026-12-01",
            source: "old",
          },
          {
            crop: "Rice",
            price: "111",
            market: "Lahore",
            date: "2026-12-15",
            source: "demo",
          },
        ];
      },
    },
  };
  const prices = await pricesForFarm(db, "Lahore", "2026-12-29");
  assert.deepEqual(prices.wheat, {
    price: 99.25,
    market: "Lahore",
    date: "2026-12-28",
    source: "demo",
    unit: "PKR/kg",
  });
  assert.equal(prices.rice.price, 111);
  assert.equal(prices.maize, undefined);
});
