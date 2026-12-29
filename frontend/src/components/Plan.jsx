import React, { useState } from "react";
import { Tooltip, PieChart, Pie, Cell } from "recharts";
import i18n from "i18next";
import Chart from "./Chart.jsx";
const t = (key) => i18n.t(key);
const money = (value) => "Rs " + Number(value).toLocaleString("en-PK", { maximumFractionDigits: 2 });
const sum = (items, get) => items.reduce((total, item) => total + Number(get(item)), 0);
const cap = (value) => value.charAt(0).toUpperCase() + value.slice(1).replace(/[A-Z]/g, (letter) => " " + letter.toLowerCase());
export default function Plan({ row }) {
  const [idx, set] = useState(0),
    [values, edit] = useState({});
  const a = row.results || [],
    r = a[idx];
  if (!r) return null;
  const acres = Number(
    row.acres || r.revenue / (r.price * r.kgPerAcre) || row.farm?.acres || 1,
  );
  const profit =
    (values.price ?? r.price) * (values.kgPerAcre ?? r.kgPerAcre) * acres -
    (values.cost ?? r.cost);
  return (
    <article>
      <h2>
        {row.season} · {money(row.budget)}
      </h2>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {[
                "Crop",
                "Score",
                "kg/ac",
                "Rs/kg",
                "Cost",
                "Revenue",
                "Profit",
                "Risk",
                "Allocated ac",
                "Method",
              ].map((k) => (
                <th key={k}>{t(k)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {a.map((x, i) => (
              <tr key={x.crop}>
                <td>
                  <button
                    onClick={() => {
                      set(i);
                      edit({});
                    }}
                  >
                    {x.crop}
                  </button>
                </td>
                {[
                  "score",
                  "kgPerAcre",
                  "price",
                  "cost",
                  "revenue",
                  "profit",
                  "risk",
                  "allocated",
                  "method",
                ].map((k) => (
                  <td key={k}>
                    {typeof x[k] === "number" ? Number(x[k].toFixed(2)) : x[k]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="tiles">
        <div>
          <h3>
            {r.crop} · {t("What if?")}
          </h3>
          <p>{r.reason}</p>
          {(r.classificationMethod || r.yieldMethod) && (
            <div className="prediction-methods">
              <p>
                <strong>{t("Crop classification")}</strong> ·{" "}
                {r.classificationMethod || "Not recorded"}
              </p>
              <p>
                <strong>{t("Yield estimate")}</strong> ·{" "}
                {r.yieldMethod || "Not recorded"}
              </p>
            </div>
          )}
          {(r.quote || r.priceSource || r.priceDate) && (
            <p>
              Price source ·{" "}
              {r.quote?.source || r.priceSource || "Not recorded"}{" "}
              {(r.quote?.date || r.priceDate) &&
                `· ${String(r.quote?.date || r.priceDate).slice(0, 10)}`}{" "}
              {r.quote?.market && `· ${r.quote.market}`}
            </p>
          )}
          {r.beyondData && (
            <p className="prediction-warning">
              {t("The prediction year is beyond the training period.")}
            </p>
          )}
          {Array.isArray(r.warnings) &&
            r.warnings.map((warning, i) => (
              <p className="prediction-warning" key={i}>
                {warning}
              </p>
            ))}
          <details>
            <summary>{t("Suitability factors")}</summary>
            <p>
              {t("Rule points before weighting. These are not probabilities.")}
            </p>
            {Object.entries(r.factors || {}).map(([key, v]) => (
              <p key={key}>
                {cap(key)} · {Math.round(v * 100)}/100{" "}
                {row.weights && " × weight " + row.weights[key]}
              </p>
            ))}
            <p>
              Where supported, the classifier contributes 20% of the score.
              Estimates are experimental.
            </p>
          </details>
          <p>
            Break-even {money(r.breakEvenPrice)}/kg · ROI {r.roi?.toFixed(1)}% ·
            Production {Math.round(r.production)} kg
          </p>
          <p>
            Price ±10% · {money(r.pessimistic)} to {money(r.optimistic)} profit
          </p>
          {["price", "kgPerAcre", "cost"].map((k) => (
            <label key={k}>
              {cap(k)}
              <input
                type="number"
                min="0"
                value={values[k] ?? r[k]}
                onChange={(e) => edit({ ...values, [k]: +e.target.value })}
              />
            </label>
          ))}
          <h3>Profit · {money(profit)}</h3>
        </div>
        <div>
          <h3>{t("Land allocation")}</h3>
          <p>
            {(acres - sum(a, (x) => x.allocated)).toFixed(2)} ac unallocated ·{" "}
            {money(sum(a, (x) => x.investment + x.allocationProfit))} revenue
          </p>
          {a
            .filter((x) => x.allocated > 0)
            .map((x) => (
              <p key={x.crop}>
                {x.crop} · {((100 * x.allocated) / acres).toFixed(1)}% ·{" "}
                {money(x.investment)} cost · {money(x.allocationProfit)} profit
              </p>
            ))}
          <PieChart width={245} height={195}>
            <Pie
              isAnimationActive={false}
              data={a}
              dataKey="allocated"
              nameKey="crop"
              innerRadius={42}
              outerRadius={80}
            >
              {a.map((x, i) => (
                <Cell
                  key={i}
                  fill={
                    ["#1b6547", "#eba440", "#83bf72", "#c67549", "#609fa3"][i]
                  }
                />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
          <p>
            Investment {money(sum(a, (x) => x.investment))} · Profit{" "}
            {money(sum(a, (x) => x.allocationProfit))}
          </p>
          <small>Score components · {r.crop}</small>
          <Chart
            data={Object.entries(r.factors || {}).map(([name, v]) => ({
              name,
              points: Math.round(100 * v),
            }))}
            x="name"
            y="points"
          />
        </div>
      </div>
    </article>
  );
}
