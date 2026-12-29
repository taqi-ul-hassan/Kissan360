// Illustrative planning inputs, NOT training observations or live quotes.
// crop, season, water tier, kg/acre, PKR/kg, PKR/acre, preferred soil
export const crops = [
  ["Wheat", "Rabi", 2, 1400, 80, 82000, "Loam"],
  ["Rice", "Kharif", 3, 1700, 95, 115000, "Clay"],
  ["Maize", "Kharif", 2, 2400, 65, 110000, "Loam"],
  ["Cotton", "Kharif", 2, 850, 190, 140000, "Loam"],
  ["Sugarcane", "Kharif", 3, 25000, 11, 210000, "Silt"],
  ["Mustard", "Rabi", 1, 650, 200, 70000, "Sand"],
  ["Potato", "Rabi", 2, 9500, 30, 230000, "Sand"],
  ["Onion", "Rabi", 2, 6500, 33, 155000, "Silt"],
  ["Tomato", "Rabi", 2, 7000, 28, 180000, "Loam"],
  ["Sunflower", "Rabi", 1, 800, 155, 83000, "Loam"],
  ["Chickpea", "Rabi", 1, 480, 220, 53000, "Sand"],
];
export const defaults = {
  soil: 15,
  season: 25,
  weather: 10,
  water: 15,
  budget: 15,
  profit: 15,
  risk: 5,
};
export async function ml(path, body) {
  try {
    let response = await fetch(
      (process.env.ML_URL || "http://127.0.0.1:8000") + path,
      {
        signal: AbortSignal.timeout(3500),
        ...(body
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            }
          : {}),
      },
    );
    if (response.ok) return await response.json();
  } catch {}
  return null;
}
export function finance(acres, kgPerAcre, price, costPerAcre) {
  if (![acres, kgPerAcre, price, costPerAcre].every(Number.isFinite) ||
      acres <= 0 || kgPerAcre < 0 || price < 0 || costPerAcre < 0) {
    throw new RangeError("Area must be positive and yield, price and cost must be nonnegative finite numbers");
  }
  const production = kgPerAcre * acres,
    revenue = production * price,
    cost = acres * costPerAcre,
    profit = revenue - cost;
  return {
    production,
    revenue,
    cost,
    profit,
    profitPerAcre: profit / acres,
    roi: cost ? (100 * profit) / cost : null,
    breakEvenPrice: production ? cost / production : null,
    breakEvenKg: price ? cost / price : null,
    optimistic: 1.1 * revenue - cost,
    pessimistic: 0.9 * revenue - cost,
  };
}
export async function recommend(f, p, w = defaults, predict = ml) {
  const input = {
    ph: f.ph,
    ...Object.fromEntries(
      ["N", "P", "K", "temperature", "humidity", "rainfall"].map((k) => [
        k,
        p[k],
      ]),
    ),
  };
  const model = Object.values(input).every(Number.isFinite)
    ? await predict("/predict/crop", input)
    : null;
  const water = { low: 1, medium: 2, high: 3 }[f.water] || 1;
  const rows = await Promise.all(
    crops.map(async ([crop, season, need, base, demoPrice, expense, soil]) => {
      const quote = p.marketPrices?.[crop.toLowerCase()] ?? p.marketPrices?.[crop];
      const hasQuote = Number.isFinite(Number(quote?.price)) && Number(quote.price) > 0;
      const price = hasQuote ? Number(quote.price) : demoPrice;
      const y = ["Wheat", "Rice", "Maize", "Potato"].includes(crop)
        ? await predict("/predict/yield", {
            crop,
            year: new Date().getFullYear(),
          })
        : null;
      const learned = Number.isFinite(y?.kgPerAcre) && y.kgPerAcre > 0;
      const kgPerAcre = learned ? y.kgPerAcre : base;
      const a = finance(f.acres, kgPerAcre, price, expense);
      const danger =
        need > water ||
        (Number.isFinite(p.temperature) && (p.temperature >= 40 || p.temperature <= 3)) ||
        p.rainfall > 300;
      const factors = {
        soil:
          (soil === f.soil?.trim() ? 0.6 : 0.25) +
          (f.ph >= 5.5 && f.ph <= 8 ? 0.4 : 0),
        season: +(season === p.season),
        weather:
          p.temperature == null
            ? 0.5
            : +(season === "Rabi" ? p.temperature < 30 : p.temperature > 18),
        water: Math.min(1, water / need),
        budget: Math.min(1, p.budget / a.cost),
        profit: Math.max(0, Math.min(1, a.profit / a.cost)),
        risk: +!danger,
      };
      let score =
        Object.keys(defaults).reduce((n, k) => n + w[k] * factors[k], 0) /
        Object.values(w).reduce((a, b) => a + b);
      const raw = model?.scores?.[crop] ?? model?.scores?.[crop.toLowerCase()];
      const vote = Number.isFinite(raw) && raw >= 0 && raw <= 1 ? raw : null;
      const classificationMethod = vote == null ? "Rules" : "Experimental Indian classifier";
      const yieldMethod = learned ? "Pakistan national estimate" : "Demo yield";
      const warnings = [];
      if (learned && y.beyondData) warnings.push("Beyond training period (after 2024)");
      if (vote == null) warnings.push(model ? "No matching classifier label" : "Incomplete inputs, outside range or classifier unavailable");
      if (vote != null) score = 0.8 * score + 0.2 * vote;
      return {
        crop,
        ...a,
        price,
        kgPerAcre,
        score: Math.round(score * 100),
        factors,
        waterNeed: need,
        risk: danger ? "High" : "Moderate",
        classificationMethod, yieldMethod, warnings,
        beyondData: learned && !!y.beyondData,
        quote: hasQuote ? quote : null,
        method: vote != null || learned ? "Hybrid" : "Rules",
        version: (learned && y.version) || (vote != null && model?.version) || "rules-1",
        reason: [
          season,
          soil,
          "water " + need + "/3",
          danger ? "weather or water stress" : "check local conditions",
          classificationMethod, yieldMethod, ...warnings,
          hasQuote ? [quote.market, quote.date, quote.source, "demo costs"].join(" · ") : "demo prices & costs",
        ].join(" · "),
      };
    }),
  );
  let left = f.acres,
    cash = p.budget;
  return rows
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((r) => {
      const share =
        r.risk === "High" || r.profit <= 0 || !r.factors.season
          ? 0
          : Math.min(left / f.acres, 0.5, cash / r.cost);
      const allocated = Math.floor(share * f.acres * 100) / 100;
      left -= allocated;
      const investment = (allocated / f.acres) * r.cost;
      cash -= investment;
      return {
        ...r,
        allocated,
        investment,
        allocationProfit: (r.profit * allocated) / f.acres,
      };
    });
}
