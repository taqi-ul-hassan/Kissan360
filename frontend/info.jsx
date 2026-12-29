import React from "react";
import { Link } from "react-router-dom";
import i18n from "i18next";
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
const translations = {
  about:
    "کسان ۳۶۰ پنجاب کے کسانوں کے لیے ایک تعلیمی منصوبہ ہے۔ اس میں کھیت کا ریکارڈ، فصلوں کا موازنہ، منڈی کے نرخ اور مشینری کی درخواستیں شامل ہیں۔ سفارشات تعلیمی اندازے ہیں۔ مقامی زرعی ماہر سے مشورہ کریں۔",
  features:
    "میرے کھیت میں اپنی زمین درج کریں۔ فصل کے منصوبہ ساز میں مختلف فصلوں اور قیمتوں کا موازنہ کریں۔ ڈیجیٹل کھاتے میں آمدنی اور اخراجات درج کریں۔ کیلنڈر میں آبپاشی کا وقت مقرر کریں اور موسم دیکھیں۔ تصدیق کے بعد مشینری مالکان درخواستیں قبول کر سکتے ہیں۔",
  crops:
    "فصلوں کے منصوبے میں موسم اور پانی کی مثالی ضروریات استعمال ہوتی ہیں۔ پانی کی طلب ایک سے تین درجوں میں ظاہر ہوتی ہے۔ اصل حالات ضلع اور فصل کی قسم کے مطابق مختلف ہو سکتے ہیں۔",
  contact:
    "لاگ ان کے بعد پروفائل میں شکایت درج کریں۔ سافٹ ویئر کے مسائل کے لیے پبلک پروجیکٹ ٹریکر استعمال کریں۔ ذاتی اور زرعی معلومات عوامی رپورٹ میں شامل نہ کریں۔",
  privacy:
    "یہ ایپ اکاؤنٹ، کھیت، مالی اندراجات، اپ لوڈز اور منصوبہ بندی کا ریکارڈ سرور پر محفوظ کرتی ہے۔ سیشن کوکی لاگ ان برقرار رکھتی ہے۔ زبان کی ترجیح براؤزر میں محفوظ ہوتی ہے۔ مشینری کی فہرست عوامی ہے۔ نقشہ اور موسم کی معلومات متعلقہ خدمات کو بھیجی جاتی ہیں۔ مشترکہ مظاہرے میں نمونہ ڈیٹا استعمال کریں۔",
  terms:
    "یہ تعلیمی مظاہرہ ہے۔ متوقع نرخ، اخراجات اور پیداوار اصل نتائج سے مختلف ہو سکتے ہیں۔ فیصلہ کرنے سے پہلے مقامی نرخ دیکھیں۔ بکنگ اور ادائیگی کی صورتحال رقم منتقل نہیں کرتیں۔ صرف اجازت یافتہ مواد اپ لوڈ کریں۔",
};
const t = (key) => i18n.t(String(key));
export function Info({ page }) {
  const [title, copy] = information[page];
  return (
    <article>
      <h1>{t(title)}</h1>
      <p>{i18n.language === "ur" ? translations[page] : copy}</p>
      {page === "contact" && (
        <a
          className="cta"
          href="https://github.com/taqi-ul-hassan/Kissan360/issues"
        >
          {t("Project tracker")} ↗
        </a>
      )}
      {page === "crops" && (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {["Crop", "Season", "Water", "Soil"].map((h) => (
                  <th key={h}>{t(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {examples.map((a) => (
                <tr key={a[0]}>
                  {a.map((x) => (
                    <td key={x}>{t(x)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Link to="/">← {t("Home")}</Link>
    </article>
  );
}
export function Footer() {
  return (
    <footer>
      {Object.entries(information).map(([p, [title]]) => (
        <Link key={p} to={"/" + p}>
          {t(title)}
        </Link>
      ))}
    </footer>
  );
}
