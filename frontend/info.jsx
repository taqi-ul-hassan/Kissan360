import React from "react";
import { Link } from "react-router-dom";
export const information = {
  about: [
    "About",
    "Kissan360 is a semester project for farmers in Punjab. It brings farm records, crop comparisons, local prices and machinery requests together. Recommendations are educational estimates. Review assumptions with a local agricultural adviser.",
  ],
  features: [
    "Features",
    "Register your land in My farms. Use Crop planner to compare five options and test sale prices. Record actual income and expenses in Digital Khata. Schedule irrigation on the Calendar, then check the weather for your farm. Machinery owners can publish rates and accept requests after verification.",
  ],
  crops: [
    "Crop information",
    "The planner uses illustrative season and water preferences. Water demand is relative, from 1 (lower) to 3 (higher). Soil preferences are examples. Actual conditions vary by district and cultivar.",
  ],
  contact: [
    "Contact",
    "Report a problem through Profile → Send complaint after signing in. For software issues, use the public project tracker. Keep personal information and farming records out of public reports.",
  ],
  privacy: [
    "Privacy",
    "This application stores account details, farm records, financial entries, uploads and planning inputs on the server. A session cookie keeps you signed in. This browser remembers your language choice. Machinery listings and associated pictures are public. Map requests go to OpenStreetMap. Coordinates are sent to Open-Meteo for forecasts. Use sample data on shared demonstration systems.",
  ],
  terms: [
    "Terms",
    "This demonstration is for education. Predicted prices, costs and yields may differ substantially from actual results. Check local market information before making decisions. Booking requests and recorded payment statuses do not transfer funds. Only upload content you have permission to share.",
  ],
};
const examples = [
  ["Wheat", "Rabi", 2, "Loam"],
  ["Rice", "Kharif", 3, "Clay"],
  ["Maize", "Kharif", 2, "Loam"],
  ["Cotton", "Kharif", 2, "Loam"],
  ["Sugarcane", "Kharif", 3, "Silt"],
  ["Mustard", "Rabi", 1, "Sand"],
  ["Potato", "Rabi", 2, "Sand"],
  ["Onion", "Rabi", 2, "Loam"],
  ["Tomato", "Rabi", 2, "Loam"],
  ["Sunflower", "Rabi", 1, "Loam"],
  ["Chickpea", "Rabi", 1, "Sand"],
];
export function Info({ page }) {
  const [title, copy] = information[page];
  return (
    <article>
      <h1>{title}</h1>
      <p>{copy}</p>
      {page === "contact" && (
        <a
          className="cta"
          href="https://github.com/taqi-ul-hassan/Kissan360/issues"
        >
          Project tracker ↗
        </a>
      )}
      {page === "crops" && (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {["Crop", "Season", "Water", "Soil"].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {examples.map((a) => (
                <tr key={a[0]}>
                  {a.map((x) => (
                    <td key={x}>{x}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Link to="/">← Home</Link>
    </article>
  );
}
export function Footer() {
  return (
    <footer>
      {Object.entries(information).map(([p, [title]]) => (
        <Link key={p} to={"/" + p}>
          {title}
        </Link>
      ))}
    </footer>
  );
}
