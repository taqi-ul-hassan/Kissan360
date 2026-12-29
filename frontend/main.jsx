import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
} from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import {
  Sprout,
  LayoutDashboard,
  Tractor,
  CalendarDays,
  Wallet,
  MapPin,
  CloudSun,
  ChartNoAxesCombined,
  User,
  Bell,
  Shield,
  LogOut,
  Languages,
  ArrowRight,
  Menu,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import i18n from "i18next";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "@fontsource-variable/manrope";
import "@fontsource/noto-naskh-arabic";
import { Footer, Info, information } from "./info.jsx";
import fields from "./fields.svg";
import "./style.css";
const labels = {
  dashboard: "Dashboard",
  farms: "My farms",
  plans: "Crop planner",
  transactions: "Digital Khata",
  tasks: "Calendar",
  weather: "Weather",
  prices: "Mandi prices",
  machines: "Machinery",
  bookings: "Bookings",
  notices: "Notifications",
  profile: "Profile",
  admin: "Administration",
};
const icons = [
  LayoutDashboard,
  MapPin,
  Sprout,
  Wallet,
  CalendarDays,
  CloudSun,
  ChartNoAxesCombined,
  Tractor,
  CalendarDays,
  Bell,
  User,
  Shield,
];
const ur = [
  "ڈیش بورڈ",
  "میرے کھیت",
  "فصل کا منصوبہ",
  "ڈیجیٹل کھاتہ",
  "کیلنڈر",
  "موسم",
  "منڈی کے نرخ",
  "مشینری",
  "بکنگ",
  "اطلاعات",
  "پروفائل",
  "انتظامیہ",
];
i18n.init({
  lng: localStorage.language || "en",
  resources: {
    ur: {
      translation: {
        ...Object.fromEntries(Object.values(labels).map((k, i) => [k, ur[i]])),
        Save: "محفوظ کریں",
        Login: "لاگ ان",
        Register: "رجسٹر",
        Logout: "لاگ آؤٹ",
        Search: "تلاش",
        Edit: "تبدیل کریں",
        Delete: "حذف",
        Name: "نام",
        Email: "ای میل",
        Password: "پاس ورڈ",
        District: "ضلع",
        Acres: "ایکڑ",
        Water: "پانی",
        Soil: "مٹی",
        Budget: "بجٹ",
        Season: "موسم",
        Income: "آمدنی",
        Expenses: "اخراجات",
        Profit: "منافع",
        Date: "تاریخ",
        Amount: "رقم",
        Category: "قسم",
        Crop: "فصل",
        Farm: "کھیت",
        "Start planning": "منصوبہ بنائیں",
        "Grow smarter.": "بہتر کاشت کریں۔",
        "Get started": "شروع کریں",
        "Add farm": "کھیت شامل کریں",
        "New plan": "نیا منصوبہ",
        "New transaction": "نیا اندراج",
        "New task": "نیا کام",
        Cancel: "منسوخ",
      },
    },
  },
});
i18n.addResourceBundle(
  "ur",
  "translation",
  {
    "New task": "نیا کام",
    "List machinery": "مشین شامل کریں",
    "Add price": "نرخ شامل کریں",
    Announcement: "اعلان",
    Role: "کردار",
    Farmer: "کسان",
    Owner: "مالک",
    Province: "صوبہ",
    Tehsil: "تحصیل",
    Village: "گاؤں",
    Irrigation: "آبپاشی",
    "Previous crop": "پچھلی فصل",
    Photo: "تصویر",
    Loam: "میرا",
    Clay: "چکنی",
    Sand: "ریتلی",
    Silt: "گاد",
    Low: "کم",
    Medium: "درمیانہ",
    High: "زیادہ",
    Rabi: "ربیع",
    Kharif: "خریف",
    Temperature: "درجہ حرارت",
    Humidity: "نمی",
    Rainfall: "بارش",
    Type: "قسم",
    Expense: "خرچ",
    Buyer: "خریدار",
    Payment: "ادائیگی",
    Paid: "ادا شدہ",
    Pending: "زیر التوا",
    Title: "عنوان",
    Priority: "ترجیح",
    Normal: "عام",
    Rate: "کرایہ",
    Unit: "اکائی",
    Hour: "گھنٹہ",
    Day: "دن",
    Acre: "ایکڑ",
    Description: "تفصیل",
    Market: "منڈی",
    Price: "قیمت",
    Source: "ماخذ",
    Text: "تحریر",
    Start: "آغاز",
    End: "اختتام",
    Units: "اکائیاں",
    Rating: "درجہ بندی",
    "Current password": "موجودہ پاس ورڈ",
    Score: "اسکور",
    Cost: "لاگت",
    Revenue: "آمدنی",
    Risk: "خطرہ",
    Method: "طریقہ",
    "Allocated ac": "مختص ایکڑ",
    "Land allocation": "زمین کی تقسیم",
    Optional: "اختیاری",
    Complete: "مکمل",
    Reopen: "دوبارہ کھولیں",
    "No records yet.": "ابھی کوئی ریکارڈ نہیں۔",
    "Forgot password?": "پاس ورڈ بھول گئے؟",
    Forgot: "پاس ورڈ کی بازیابی",
    Reset: "نیا پاس ورڈ",
    Token: "کوڈ",
    "Request booking": "بکنگ کی درخواست",
    Review: "تبصرہ",
    "Send complaint": "شکایت بھیجیں",
    "What if?": "اگر ایسا ہو؟",
    Ownership: "ملکیت",
    Owned: "ذاتی",
    Rented: "کرائے پر",
    "Current crop": "موجودہ فصل",
    Quantity: "مقدار",
    "Selling price": "فروخت کی قیمت",
    Kind: "سرگرمی",
    Custom: "دیگر",
    Sowing: "بوائی",
    Harvest: "کٹائی",
    Fertilizer: "کھاد",
    Inspection: "معائنہ",
    All: "تمام",
    Week: "ہفتہ",
    Month: "مہینہ",
    Reminder: "یاددہانی",
  },
  true,
  true,
);
const t = (k) => i18n.t(k),
  money = (n) =>
    "Rs " + Number(n).toLocaleString("en-PK", { maximumFractionDigits: 2 }),
  sum = (a, f) => a.reduce((s, x) => s + Number(f(x)), 0),
  today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Karachi" });
const ctx = createContext(),
  cap = (s) =>
    s.charAt(0).toUpperCase() +
    s.slice(1).replace(/[A-Z]/g, (l) => " " + l.toLowerCase());
async function api(path, data, method = "POST") {
  const form = data instanceof FormData;
  const r = await fetch(
    "/api/" + path,
    data === undefined
      ? {}
      : {
          method,
          headers: form ? {} : { "Content-Type": "application/json" },
          body: form ? data : JSON.stringify(data),
        },
  );
  const j = await r.json().catch(() => null);
  if (!r.ok) throw Error(j?.error || r.statusText);
  return j;
}
function Form({ spec, initial = {}, action, button = "Save", rate }) {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { isSubmitting },
  } = useForm();
  const { s, run } = useContext(ctx);
  return (
    <form
      onSubmit={handleSubmit((data) =>
        run(async () => {
          if (data.photo) {
            if (data.photo.length) {
              const f = new FormData();
              f.append("file", data.photo[0]);
              data.photo = (await api("upload", f)).url;
            } else delete data.photo;
          }
          await action(
            Object.fromEntries(
              Object.entries(data).filter(
                ([, v]) => v !== "" && !Number.isNaN(v),
              ),
            ),
          );
          reset();
        }),
      )}
    >
      {spec
        .split(" ")
        .filter(Boolean)
        .map((item) => {
          const [name, type = "text", def] = item.replace("?", "").split(":");
          const opts =
            name === "farmId"
              ? s.farms.map((f) => [f.id, f.name])
              : type.includes("|")
                ? type.split("|").map((v) => [v, cap(v)])
                : null;
          const props = {
            required: !item.includes("?"),
            defaultValue:
              name === "photo"
                ? undefined
                : (initial[name] ?? (type === "date" ? today : def)),
            ...register(name, { valueAsNumber: type === "number" }),
          };
          return (
            <label key={name}>
              {t(name === "farmId" ? "Farm" : name === "ph" ? "pH" : cap(name))}
              {item.includes("?") ? " *" : ""}
              {opts ? (
                <select {...props}>
                  {opts.map(([v, l]) => (
                    <option value={v} key={v}>
                      {t(l)}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  {...props}
                  type={type}
                  step="any"
                  min={
                    type === "number" && name !== "temperature" ? 0 : undefined
                  }
                  accept={
                    type === "file"
                      ? spec.includes("amount:")
                        ? "image/png,image/jpeg,image/webp,application/pdf"
                        : "image/png,image/jpeg,image/webp"
                      : undefined
                  }
                  minLength={name === "password" ? 8 : undefined}
                />
              )}
            </label>
          );
        })}
      {rate && <p>Rental cost · {money(rate * watch("units", 1))}</p>}
      <button disabled={isSubmitting}>{isSubmitting ? "…" : t(button)}</button>
      {spec.includes("?") && <small>* {t("Optional")}</small>}
    </form>
  );
}
function MapView({ farm }) {
  const ref = useRef();
  useEffect(() => {
    const p = [+farm.lat, +farm.lng];
    const m = L.map(ref.current).setView(p, 12);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(m);
    L.circleMarker(p).addTo(m);
    return () => m.remove();
  }, [farm.lat, farm.lng]);
  return <div style={{ height: 230 }} ref={ref} />;
}
function Stats({ items }) {
  return (
    <div className="tiles">
      {Object.entries(items).map(([k, v]) => (
        <article key={k}>
          <small>{t(k)}</small>
          <h2>{v}</h2>
        </article>
      ))}
    </div>
  );
}
function Chart({ data, x, y }) {
  return (
    <ResponsiveContainer width="100%" height={210}>
      <BarChart data={data}>
        <XAxis dataKey={x} fontSize={11} />
        <Tooltip />
        <Bar
          isAnimationActive={false}
          dataKey={y}
          fill="#31815d"
          radius={[6, 6, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
function Plan({ row }) {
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
          {(r.classificationMethod || r.yieldMethod) && <div className="prediction-methods"><p><strong>Crop classification</strong> · {r.classificationMethod || "Not recorded"}</p><p><strong>Yield estimate</strong> · {r.yieldMethod || "Not recorded"}</p></div>}
          {(r.quote || r.priceSource || r.priceDate) && <p>Price source · {r.quote?.source || r.priceSource || "Not recorded"} {(r.quote?.date || r.priceDate) && `· ${String(r.quote?.date || r.priceDate).slice(0,10)}`} {r.quote?.market && `· ${r.quote.market}`}</p>}
          {r.beyondData && <p className="prediction-warning">The prediction year is beyond the training period.</p>}
          {Array.isArray(r.warnings) && r.warnings.map((warning, i) => <p className="prediction-warning" key={i}>{warning}</p>)}
          <details>
            <summary>Suitability factors</summary>
            <p>Rule points before weighting. These are not probabilities.</p>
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
const forms = {
  farms: [
    "Add farm",
    "name province:text:Punjab district tehsil? village? ownership:owned|rented acres:number crop? season?:Rabi|Kharif soil:Loam|Clay|Sand|Silt ph:number:7 water:medium|high|low irrigation? previousCrop? lat?:number lng?:number photo?:file",
  ],
  plans: [
    "New plan",
    "farmId season:Rabi|Kharif budget:number temperature?:number humidity?:number rainfall?:number N?:number P?:number K?:number",
  ],
  transactions: [
    "New transaction",
    "farmId type:expense|income category amount:number date:date crop? season?:Rabi|Kharif quantity?:number price?:number buyer? payment:paid|pending photo?:file",
  ],
  tasks: [
    "New task",
    "farmId title kind:custom|sowing|irrigation|fertilizer|inspection|harvest date:date priority:normal|high",
  ],
  machines: [
    "List machinery",
    "name district rate:number unit:hour|day|acre description? photo?:file",
  ],
  prices: ["Add price", "market crop price:number date:date source"],
  notices: ["Announcement", "text"],
};
function Weather() {
  const { s } = useContext(ctx),
    [id, pick] = useState(s.farms[0]?.id),
    [w, set] = useState();
  useEffect(() => {
    let live = true;
    set();
    if (id)
      api("weather/" + id)
        .then((x) => live && set(x))
        .catch((e) => live && set({ error: e.message }));
    return () => {
      live = false;
    };
  }, [id]);
  const d = w?.daily,
    days = d?.time.map((date, i) => ({
      date,
      high: d.temperature_2m_max?.[i],
      low: d.temperature_2m_min?.[i],
      rain: d.precipitation_probability_max?.[i],
    }));
  return (
    <article>
      <select
        aria-label="Farm"
        value={id}
        onChange={(e) => pick(e.target.value)}
      >
        {s.farms.map((f) => (
          <option key={f.id} value={f.id}>
            {f.name}
          </option>
        ))}
      </select>
      {!id
        ? "Add a farm first"
        : !w
          ? "Loading…"
          : w.error || (
              <>
                <h2>
                  {w.current?.temperature_2m} °C ·{" "}
                  {w.current?.relative_humidity_2m}% humidity
                </h2>
                <p>
                  Feels like {w.current?.apparent_temperature} °C · Rain{" "}
                  {w.current?.rain} mm · Wind {w.current?.wind_speed_10m} km/h
                </p>
                <p>
                  {w.current?.time} · {w.source} · {w.updated}
                </p>
                {days && (
                  <>
                    <p>
                      Sunrise {d.sunrise?.[0]?.slice(-5)} · Sunset{" "}
                      {d.sunset?.[0]?.slice(-5)}
                    </p>
                    <Chart data={days} x="date" y="high" />
                    {days.map((x) => (
                      <p key={x.date}>
                        {x.date} · {x.low}–{x.high} °C · Rain {x.rain}%{" "}
                        {x.rain >= 60 ? "· Check rain before irrigation" : ""}{" "}
                        {x.high >= 40 ? "· Heat warning" : ""}
                      </p>
                    ))}
                  </>
                )}
              </>
            )}
    </article>
  );
}

function App() {
  const [s, set] = useState(),
    [error, report] = useState(""),
    [lang, switchTo] = useState(i18n.language),
    [menu, toggle] = useState(false);
  const navigate = useNavigate(),
    path = useLocation().pathname.slice(1);
  const refresh = async () => {
    const state = await api("state");
    if (!state) throw Error("Service unavailable");
    set({
      farms: [],
      transactions: [],
      tasks: [],
      prices: [],
      machines: [],
      plans: [],
      bookings: [],
      notices: [],
      complaints: [],
      reviews: [],
      users: [],
      ...state,
    });
  };
  async function run(fn) {
    report("");
    try {
      await fn();
    } catch (e) {
      report(String(e.message));
    }
  }
  useEffect(() => {
    run(refresh);
  }, []);
  useEffect(() => {
    toggle(false);
    window.scrollTo(0, 0);
  }, [path]);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
  }, [lang]);
  if (!s) return <main>{error || "Loading Kissan360…"}</main>;
  const u = s.user,
    admin = u?.role === "admin",
    page = path || (u ? "dashboard" : "home");
  async function save(route, data, method) {
    const result = await api(route, data, method);
    await refresh();
    document.querySelectorAll("details[open]").forEach((d) => (d.open = false));
    return result;
  }
  const auth = ["login", "register", "forgot", "reset"].includes(page);
  const logo = (
    <Link className="logo" to="/">
      <Sprout size={33} />
      Kissan360
    </Link>
  );
  const language = (
    <button
      className="plain"
      onClick={() => {
        const next = lang === "ur" ? "en" : "ur";
        i18n.changeLanguage(next);
        localStorage.language = next;
        switchTo(next);
      }}
    >
      <Languages />
      {lang === "ur" ? "English" : "اردو"}
    </button>
  );
  const links = u
    ? Object.keys(labels).filter((k) => admin || k !== "admin")
    : ["prices", "machines", "login"];
  return (
    <ctx.Provider value={{ s, run, save, admin, u }}>
      <div className={u ? "shell" : ""}>
        <header className={menu ? "open" : ""}>
          {logo}
          <button
            className="mobile plain"
            aria-label="Menu"
            onClick={() => toggle(!menu)}
          >
            <Menu />
          </button>
          <nav>
            {links.map((k) => {
              const Icon = icons[Object.keys(labels).indexOf(k)] || User;
              return (
                <NavLink to={"/" + k} key={k}>
                  <Icon size={19} />
                  {t(labels[k] || "Login")}
                </NavLink>
              );
            })}
            {language}
            {u ? (
              <button
                className="plain"
                onClick={() =>
                  run(async () => {
                    await save("logout", {});
                    navigate("/");
                  })
                }
              >
                <LogOut />
                {t("Logout")}
              </button>
            ) : (
              <Link to="/register" className="cta">
                {t("Get started")}
              </Link>
            )}
          </nav>
        </header>
        <main>
          {error && (
            <button className="error" role="alert" onClick={() => report("")}>
              {error} ×
            </button>
          )}
          <motion.section
            key={page}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {Object.hasOwn(information, page) ? (
              <Info page={page} />
            ) : !u && page === "home" ? (
              <>
                <div className="hero landing-hero">
                  <div>
                    <small>Punjab · Pakistan</small>
                    <h1>
                      {t("Grow smarter.")}
                      <br />
                      <em>
                        {lang === "ur"
                          ? "باخبر فیصلے کریں۔"
                          : "Plan with clarity."}
                      </em>
                    </h1>
                    <p>
                      {lang === "ur"
                        ? "اپنی فصلوں، اخراجات اور مشینری کا انتظام ایک جگہ کریں۔"
                        : "Manage your fields, compare crop returns and keep your farm finances in one place."}
                    </p>
                    <Link className="cta" to="/register">
                      {t("Get started")} <ArrowRight />
                    </Link>{" "}
                    <Link to="/login">{t("Login")}</Link>
                  </div>
                  <img src={fields} alt="Punjab farmland" />
                </div>
                <section className="landing-intro"><div><small>ONE PLACE FOR YOUR FARM</small><h2>More clarity, from field to market.</h2></div><p>Bring your planning, records and equipment decisions together in a workspace designed for everyday farming.</p></section>
                <div className="tiles feature-grid">
                  {["plans", "transactions", "machines"].map((k, i) => (
                    <Link key={k} to={i === 2 ? "/machines" : "/login"}>
                      <article>
                        <small>0{i + 1}</small>
                        <h2>{t(labels[k])}</h2><p>{["Compare crop options and explore the costs behind your plan.", "Keep income, expenses and receipts together by farm.", "Find local equipment and manage booking requests."][i]}</p><span className="feature-link">Explore feature ↗</span>
                      </article>
                    </Link>
                  ))}
                </div>
                <section className="how-section"><div><small>HOW IT WORKS</small><h2>One season, better organized.</h2><p>Start with the information you have and build a clearer picture as your season progresses.</p><Link className="cta" to="/register">Create your account <ArrowRight size={18}/></Link></div><ol><li><b>01</b><span><strong>Add your farm</strong><br/>Record its location, acreage and soil conditions.</span></li><li><b>02</b><span><strong>Explore your options</strong><br/>Compare indicative crops, costs and risks.</span></li><li><b>03</b><span><strong>Track your season</strong><br/>Keep your activities and farm finances in view.</span></li></ol></section>
                <section className="faq-section"><small>GOOD TO KNOW</small><h2>Frequently asked questions</h2><details><summary>What information do I need to get started?</summary><p>You can create a farm using its location, area and basic soil details. More measurements can be added when available.</p></details><details><summary>Are the prices and crop estimates live?</summary><p>Each market quote shows its source and date. Crop projections are experimental estimates and should be checked against local advice and current prices.</p></details><details><summary>Can I manage more than one farm?</summary><p>Yes. You can add multiple farms and keep your activities and financial records associated with each one.</p></details></section>
              </>
            ) : !u && (auth || !["prices", "machines"].includes(page)) ? (
              <article className="auth">
                <h2>{t(cap(auth ? page : "login"))}</h2>
                <Form
                  spec={
                    {
                      register:
                        "name email:email password:password role:farmer|owner",
                      forgot: "email:email",
                      reset: "token password:password",
                    }[page] || "email:email password:password"
                  }
                  button={cap(auth ? page : "login")}
                  action={async (data) => {
                    const r = await save(auth ? page : "login", data);
                    if (page === "forgot") {
                      r?.token
                        ? prompt("Development reset token", r.token)
                        : alert("Check your email for a reset code.");
                      navigate("/reset");
                    } else navigate(page === "reset" ? "/login" : "/dashboard");
                  }}
                />
                <Link to="/forgot">{t("Forgot password?")}</Link> ·{" "}
                <Link to="/register">{t("Register")}</Link>
              </article>
            ) : (
              <>
                <div className="line">
                  <h1>{t(labels[page] || "Page not found")}</h1>
                  <small>
                    {u?.name} · {today}
                  </small>
                </div>
                <Workspace page={page} />
              </>
            )}
          </motion.section>
          <Footer />
        </main>
      </div>
    </ctx.Provider>
  );
}
function Workspace({ page }) {
  const { s, u, admin, save, run } = useContext(ctx);
  const [q, filter] = useState(""),
    [quantity, setQty] = useState(100),
    [freight, setCost] = useState(0),
    [charges, setCharges] = useState({}),
    [commodity, selectCommodity] = useState(""),
    [model, show] = useState();
  const [date, day] = useState(today),
    [period, scope] = useState("all"),
    [farm, choose] = useState("");
  const inPeriod = (x) => {
    if (period === "all") return true;
    if (period === "month") return x.date.startsWith(date.slice(0, 7));
    const delta = Date.parse(x.date.slice(0, 10)) - Date.parse(date);
    return delta >= 0 && delta < (period === "day" ? 1 : 7) * 86400000;
  };
  const [limit, more] = useState(20);
  const rows = (s[page] || [])
    .filter((x) => page !== "prices" || !commodity || x.crop === commodity)
    .filter((x) => (!farm || x.farmId === farm) && inPeriod(x))
    .filter((x) => JSON.stringify(x).toLowerCase().includes(q.toLowerCase()));
  if (page === "tasks") rows.sort((a, b) => a.date.localeCompare(b.date));
  const net = (x) => x.price * quantity - Number(charges[x.market] || freight);
  const latest =
    page === "prices"
      ? Array.from(
          new Map([...rows].reverse().map((x) => [x.market, x])).values(),
        )
      : [];
  const best = latest.reduce((a, b) => (!a || net(b) > net(a) ? b : a), null);
  const tx = page === "transactions" ? rows : s.transactions;
  const income = sum(
      tx.filter((x) => x.type === "income"),
      (x) => x.amount,
    ),
    expense = sum(
      tx.filter((x) => x.type === "expense"),
      (x) => x.amount,
    );
  const stats = (
    <Stats
      items={{
        Acres: sum(s.farms, (x) => x.acres),
        Income: money(income),
        Expenses: money(expense),
        Profit: money(income - expense),
      }}
    />
  );
  const patch = (key, id, data) =>
    run(() => save(key + "/" + id, data, "PATCH"));
  if (page === "dashboard")
    return (
      <>
        <div className="hero mini dashboard-hero">
          <div>
            <small>{u.role}</small>
            <h2>
              {i18n.language === "ur" ? "خوش آمدید" : "Welcome back"}, {u.name}
            </h2><p>{s.farms.length ? `${s.farms[0].district} · ${s.farms.length} ${s.farms.length === 1 ? "farm" : "farms"} in your workspace` : "Add your first farm to start planning your season."}</p>
            <Link to={s.farms.length ? "/plans" : "/farms"} className="cta">
              {t("Start planning")} <ArrowRight />
            </Link>
          </div>
          <img src={fields} alt="" />
        </div>
        {stats}
        {u.role === "owner" && (
          <Stats
            items={{
              Listings: s.machines.filter((m) => m.userId === u.id).length,
              Requests: s.bookings.filter(
                (b) => b.userId !== u.id && b.status === "pending",
              ).length,
              "Rental earnings": money(
                sum(
                  s.bookings.filter(
                    (b) => b.userId !== u.id && b.status === "completed",
                  ),
                  (b) => b.amount,
                ),
              ),
              Verification: u.verified ? "Verified" : "Pending",
            }}
          />
        )}
        {admin && (
          <Stats
            items={{
              Users: s.users.length,
              Plans: s.planCount,
              Machines: s.machines.length,
              Complaints: s.complaints.length,
            }}
          />
        )}
        <div className="dashboard-quick"><div><small>QUICK ACTIONS</small><h2>What would you like to do?</h2></div><div className="quick-links"><Link to="/farms">+ Add farm</Link><Link to="/transactions">+ Record transaction</Link><Link to="/tasks">+ Add activity</Link><Link to="/weather">View weather ↗</Link></div></div>
        <div className="tiles dashboard-insights">
          <article>
            <small>YOUR SCHEDULE</small><h2>{t("Calendar")}</h2>
            {s.tasks
              .filter((x) => !x.done)
              .sort((a, b) => a.date.localeCompare(b.date))
              .slice(0, 5)
              .map((x) => (
                <p key={x.id}>
                  {x.date.slice(0, 10)} · {x.title}
                </p>
              ))}
            {!s.tasks.some(x=>!x.done) && <p>No upcoming activities. Add a task to plan ahead.</p>}
            <Link to="/tasks">{t("New task")} ↗</Link>
          </article>
          <article>
            <small>YOUR FINANCES</small><h2>{t("Digital Khata")}</h2>
            <Chart
              data={[
                { name: t("Income"), value: income },
                { name: t("Expenses"), value: expense },
              ]}
              x="name"
              y="value"
            />
          </article>
        </div>
      </>
    );
  if (page === "weather") return <Weather />;
  if (page === "profile")
    return (
      <article>
        {u.photo && <img className="photo" src={u.photo} alt="Profile" />}
        <Form
          spec={
            "name email:email photo?:file currentPassword?:password password?:password " +
            (!admin ? "role:farmer|owner" : "")
          }
          initial={u}
          action={(d) => save("profile", d, "PATCH")}
        />
        <h3>{t("Send complaint")}</h3>
        <Form spec="text" action={(d) => save("complaints", d)} />
      </article>
    );
  if (page === "admin" && admin)
    return (
      <>
        {s.audits?.length > 0 && (
          <details>
            <summary>Audit trail</summary>
            <pre>{JSON.stringify(s.audits, null, 2)}</pre>
          </details>
        )}
        <article>
          <h2>Scoring weights</h2>
          <Form
            spec={Object.keys(s.weights)
              .map((k) => k + ":number")
              .join(" ")}
            initial={s.weights}
            action={(d) => save("weights", d)}
          />
          <button
            onClick={() => run(async () => show(await api("models/info")))}
          >
            Model details
          </button>
          {model && <pre>{JSON.stringify(model, null, 2)}</pre>}
        </article>
        <article>
          Import market prices (CSV)
          <input
            type="file"
            accept=".csv"
            onChange={(e) =>
              run(async () => {
                const f = new FormData();
                f.append("file", e.target.files[0]);
                await save("import", f);
              })
            }
          />
        </article>
        {s.users.map((x) => (
          <article key={x.id}>
            {x.name} · {x.email} · {x.role}{" "}
            {x.id !== u.id && (
              <button
                onClick={() => patch("users", x.id, { active: !x.active })}
              >
                {x.active ? "Suspend" : "Activate"}
              </button>
            )}{" "}
            {x.role === "owner" && (
              <button
                onClick={() => patch("users", x.id, { verified: !x.verified })}
              >
                {x.verified ? "Unverify" : "Verify"}
              </button>
            )}
          </article>
        ))}
        {s.complaints.map((x) => (
          <article key={x.id}>
            {x.text} · {x.status}{" "}
            <button
              onClick={() => patch("complaints", x.id, { status: "closed" })}
            >
              Close
            </button>
          </article>
        ))}
      </>
    );
  if (!labels[page] || page === "admin") return <Link to="/">Home</Link>;
  const spec = forms[page],
    canAdd =
      u &&
      spec &&
      (!["notices", "prices"].includes(page) || admin) &&
      (page !== "machines" || u.role === "owner");
  return (
    <>
      {canAdd && (
        <details>
          <summary>{t(spec[0])} ＋</summary>
          <Form spec={spec[1]} action={(data) => save(page, data)} />
        </details>
      )}
      <div className="line">
        <input
          type="search"
          placeholder={t("Search")}
          value={q}
          onChange={(e) => filter(e.target.value)}
        />
        <button onClick={() => window.print()}>PDF</button>
        {rows.length > 0 && (
          <a
            download={page + ".csv"}
            href={
              "data:text/csv;charset=utf-8," +
              encodeURIComponent(
                [
                  Object.keys(rows[0]),
                  ...rows.map((r) => Object.keys(rows[0]).map((k) => r[k])),
                ]
                  .map((row) =>
                    row
                      .map(
                        (v) =>
                          '"' +
                          String(v ?? "")
                            .replace(/^[=+@-]/, "'$&")
                            .replaceAll('"', '""') +
                          '"',
                      )
                      .join(","),
                  )
                  .join("\n"),
              )
            }
          >
            CSV
          </a>
        )}
      </div>
      {["tasks", "transactions", "plans"].includes(page) && (
        <article>
          <label>
            {t("Farm")}
            <select value={farm} onChange={(e) => choose(e.target.value)}>
              <option value="">{t("All")}</option>
              {s.farms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </label>
          {page !== "plans" && (
            <>
              <input
                aria-label="Period start"
                type="date"
                value={date}
                onChange={(e) => day(e.target.value)}
              />
              {["all", "day", "week", "month"].map((p) => (
                <button
                  className={period === p ? "" : "plain"}
                  key={p}
                  onClick={() => scope(p)}
                >
                  {t(cap(p))}
                </button>
              ))}
            </>
          )}
        </article>
      )}
      {page === "transactions" && (
        <>
          {stats}
          <Chart data={rows} x="category" y="amount" />
        </>
      )}
      {page === "prices" && (
        <article>
          <label>
            <select
              aria-label="Commodity"
              value={commodity}
              onChange={(e) => selectCommodity(e.target.value)}
            >
              <option value="">All commodities</option>
              {Array.from(new Set(s.prices.map((x) => x.crop)))
                .sort()
                .map((x) => (
                  <option key={x}>{x}</option>
                ))}
            </select>{" "}
            Quantity (kg)
            <input
              type="number"
              min="0"
              value={quantity}
              onChange={(e) => setQty(e.target.value)}
            />
          </label>
          <label>
            Transport (Rs)
            <input
              type="number"
              min="0"
              value={freight}
              onChange={(e) => setCost(e.target.value)}
            />
          </label>
          <Chart data={rows.slice(0, limit).reverse()} x="market" y="price" />
        </article>
      )}
      {page === "tasks" && (
        <article>
          <h3>Irrigation</h3>
          {["Last completed", "Next scheduled"].map((label, i) => {
            const a = rows.filter(
              (x) => x.kind === "irrigation" && x.done === !i,
            );
            return (
              <p key={label}>
                {label} · {a.at(i ? 0 : -1)?.date || "—"}
              </p>
            );
          })}
          <Link to="/weather">Check weather ↗</Link>
        </article>
      )}
      {page === "prices" &&
        rows.length > 0 &&
        new Set(rows.map((x) => x.crop)).size === 1 && (
          <article>
            <h3>Best listed net return</h3>
            {best.market} · {money(net(best))} · Latest matching quote per
            market. Check date and source before selling.
            <details>
              <summary>Adjust transport by market</summary>
              {latest.map((x) => (
                <label key={x.id}>
                  {x.market} · {x.date}
                  <input
                    type="number"
                    min="0"
                    placeholder={String(freight)}
                    value={charges[x.market] || ""}
                    onChange={(e) =>
                      setCharges({ ...charges, [x.market]: e.target.value })
                    }
                  />
                </label>
              ))}
            </details>
          </article>
        )}
      {!rows.length && <article>{t("No records yet.")}</article>}
      {rows.length > limit && (
        <button onClick={() => more(limit + 20)}>
          Show 20 more · {limit}/{rows.length}
        </button>
      )}
      {rows.slice(0, limit).map((x) => {
        const own = x.userId === u?.id,
          route = page + "/" + x.id,
          m = s.machines.find((a) => a.id === x.machineId);
        const modify =
          u &&
          (["tasks", "transactions", "farms"].includes(page) ||
            (page === "machines" && own) ||
            (page === "prices" && admin));
        return (
          <div key={x.id}>
            {page === "plans" ? (
              <Plan
                row={{ ...x, farm: s.farms.find((f) => f.id === x.farmId) }}
              />
            ) : (
              <article>
                {x.photo && page === "transactions" ? (
                  <a href={x.photo} download>
                    Download receipt ↗
                  </a>
                ) : (
                  x.photo && (
                    <img
                      className="photo"
                      src={x.photo}
                      alt={x.name || "Attachment"}
                    />
                  )
                )}
                <h3>
                  {page === "tasks" && !x.done && x.date.slice(0, 10) < today
                    ? "⚠ " + x.title
                    : x.name ||
                      x.title ||
                      x.category ||
                      x.text ||
                      x.crop ||
                      m?.name}{" "}
                  {x.amount && money(x.amount)}
                </h3>
                <p>
                  {s.farms.find((f) => f.id === x.farmId)?.name}{" "}
                  {Object.entries(x)
                    .filter(
                      ([k, v]) =>
                        v !== null &&
                        ![
                          "id",
                          "photo",
                          "name",
                          "title",
                          "category",
                          "text",
                          "createdAt",
                          "updatedAt",
                          "amount",
                        ].includes(k) &&
                        !k.endsWith("Id") &&
                        typeof v !== "object",
                    )
                    .map(([k, v]) => cap(k) + " " + String(v))
                    .join(" · ")}
                </p>
                {page === "prices" && (
                  <h3>
                    {money(x.price * 40)}/maund · Net {money(net(x))}
                  </h3>
                )}
                {page === "farms" && x.lat && x.lng && <MapView farm={x} />}
                {page === "tasks" && (
                  <button onClick={() => patch(page, x.id, { done: !x.done })}>
                    {t(x.done ? "Reopen" : "Complete")}
                  </button>
                )}
                {page === "machines" && (
                  <>
                    {admin && (
                      <button
                        onClick={() =>
                          patch("machines", x.id, { active: !x.active })
                        }
                      >
                        {x.active ? "Hide" : "Show"}
                      </button>
                    )}
                    {(s.reviews || [])
                      .filter((r) => r.machineId === x.id)
                      .map((r) => (
                        <p key={r.id}>
                          {r.rating} ★ {r.text}
                        </p>
                      ))}
                    {!u ? (
                      <Link to="/login">Login to book</Link>
                    ) : (
                      !own && (
                        <details>
                          <summary>{t("Request booking")}</summary>
                          <Form
                            rate={x.rate}
                            spec="farmId start:date end:date units:number:1"
                            action={(d) =>
                              save("bookings", { ...d, machineId: x.id })
                            }
                          />
                        </details>
                      )
                    )}
                  </>
                )}
                {page === "bookings" && (
                  <>
                    {(!own && m?.userId !== u.id
                      ? []
                      : x.status === "pending"
                        ? own
                          ? ["cancelled"]
                          : ["accepted", "rejected"]
                        : x.status === "accepted" && !own
                          ? ["completed"]
                          : []
                    ).map((status) => (
                      <button
                        key={status}
                        onClick={() => patch(page, x.id, { status })}
                      >
                        {
                          {
                            cancelled: "Cancel",
                            accepted: "Accept",
                            rejected: "Reject",
                            completed: "Complete",
                          }[status]
                        }
                      </button>
                    ))}
                    {own &&
                      x.status === "completed" &&
                      !s.reviews.some((r) => r.bookingId === x.id) && (
                        <Form
                          spec="rating:number:5 text"
                          button="Review"
                          action={(d) =>
                            save("reviews", { ...d, bookingId: x.id })
                          }
                        />
                      )}
                  </>
                )}
                {modify && (
                  <details>
                    <summary>{t("Edit")}</summary>
                    <Form
                      spec={spec[1]}
                      initial={{ ...x, date: x.date?.slice(0, 10) }}
                      action={(d) => save(route, d, "PATCH")}
                    />
                  </details>
                )}
              </article>
            )}
            {(modify || page === "plans") && (
              <button
                className="remove"
                onClick={() =>
                  confirm("Delete record?") &&
                  run(() => save(route, {}, "DELETE"))
                }
              >
                {t("Delete")}
              </button>
            )}
          </div>
        );
      })}
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
