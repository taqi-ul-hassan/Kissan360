import { useEffect, useRef, useState } from "react";
import { Mic, Send, Volume2, X } from "lucide-react";
import "./saathi.css";

const labels = {
  en: { title: "Kissan360 Saathi", intro: "Ask about your farms, saved plans, mandi prices or weather. You can also prepare a Khata entry.", send: "Send", message: "Your question or transaction", speak: "Speak", listen: "Read answer aloud", close: "Close", draft: "Review the transaction", farm: "Farm", type: "Type", amount: "Amount (PKR)", category: "Category", date: "Date", payment: "Payment status", select: "Choose…", expense: "Expense", income: "Income", paid: "Paid", pending: "Pending", confirm: "Confirm and save", discard: "Discard", saved: "Transaction saved.", incomplete: "Review every field before saving.", noSpeech: "Voice input is unavailable. Please type your message.", error: "Unable to save. Check your connection and try again.", chooseFarm: "Choose a farm to check weather.", generic: "I can look up your farms, saved plans, mandi prices and weather, or help prepare a Khata entry. Try “show my farms”, “wheat prices” or “expense 5000”." },
  ur: { title: "کسان ۳۶۰ ساتھی", intro: "اپنے کھیت، محفوظ منصوبے، منڈی نرخ یا موسم کے بارے میں پوچھیں۔ کھاتے کا اندراج بھی تیار کریں۔", send: "بھیجیں", message: "اپنا سوال یا لین دین لکھیں", speak: "بولیں", listen: "جواب سنیں", close: "بند کریں", draft: "لین دین کی جانچ کریں", farm: "کھیت", type: "قسم", amount: "رقم (روپے)", category: "مد", date: "تاریخ", payment: "ادائیگی", select: "منتخب کریں…", expense: "خرچ", income: "آمدنی", paid: "ادا شدہ", pending: "باقی", confirm: "تصدیق اور محفوظ", discard: "منسوخ", saved: "اندراج محفوظ ہو گیا۔", incomplete: "محفوظ کرنے سے پہلے تمام خانے چیک کریں۔", noSpeech: "آواز کی سہولت دستیاب نہیں۔ براہ کرم لکھیں۔", error: "محفوظ نہ ہو سکا۔ رابطہ چیک کرکے دوبارہ کوشش کریں۔", chooseFarm: "موسم کے لیے کھیت منتخب کریں۔", generic: "میں آپ کے کھیت، منصوبے، منڈی نرخ اور موسم دکھا سکتا ہوں، یا کھاتے کا اندراج تیار کر سکتا ہوں۔" },
  pa: { title: "کسان ۳۶۰ ساتھی", intro: "اپنے کھیت، منصوبے، منڈی دے بھاؤ یا موسم بارے پچھو۔ کھاتے دا اندراج وی تیار کرو۔", send: "بھیجو", message: "اپنا سوال یا لین دین لکھو", speak: "بولو", listen: "جواب سنو", close: "بند کرو", draft: "اندراج چیک کرو", farm: "کھیت", type: "قسم", amount: "رقم (روپے)", category: "مد", date: "تاریخ", payment: "ادائیگی", select: "چنو…", expense: "خرچ", income: "آمدن", paid: "ادا شدہ", pending: "باقی", confirm: "تصدیق کرکے محفوظ کرو", discard: "منسوخ", saved: "اندراج محفوظ ہو گیا۔", incomplete: "محفوظ کرن توں پہلے سارے خانے چیک کرو۔", noSpeech: "آواز دی سہولت دستیاب نئیں۔ لکھو۔", error: "محفوظ نہ ہو سکیا۔ دوبارہ کوشش کرو۔", chooseFarm: "موسم لئی کھیت چنو۔", generic: "میں کھیت، منصوبے، منڈی دے بھاؤ تے موسم دکھا سکدا ہاں، یا کھاتے دا اندراج تیار کر سکدا ہاں۔" },
};
const languages = { en: "en-PK", ur: "ur-PK", pa: "pa-PK" };
const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Karachi" });
const money = (n) => "PKR " + Number(n).toLocaleString("en-PK");

// Recognized words only prepare a draft. The user must choose and verify every field.
export function transactionDraft(text) {
  if (!/(expense|spent|purchase|bought|income|sold|sale|kharcha|khareed|kharid|khaad|آمدنی|خرچ|خرید|کھاد|فروخت)/i.test(text)) return null;
  const normalized = text.replace(/[۰-۹]/g, (n) => "۰۱۲۳۴۵۶۷۸۹".indexOf(n)).replace(/[٠-٩]/g, (n) => "٠١٢٣٤٥٦٧٨٩".indexOf(n));
  const matched = normalized.match(/\b\d+(?:,\d{3})*(?:\.\d{1,2})?\b/);
  const multiplier = /(?:hazaar|hazar|ہزار)/i.test(normalized) ? 1000 : /(?:lakh|لاکھ)/i.test(normalized) ? 100000 : 1;
  const amount = matched ? String(Number(matched[0].replaceAll(",", "")) * multiplier) : "";
  return { amount, farmId: "", type: "", category: "", date: today(), payment: "", description: text };
}

export default function Saathi({ state, save, api, language }) {
  const [open, setOpen] = useState(false), [lang, setLang] = useState(language === "ur" ? "ur" : "en");
  const [text, setText] = useState(""), [messages, setMessages] = useState([]), [draft, setDraft] = useState(null);
  const [farmId, setFarmId] = useState(""), [listening, setListening] = useState(false), [busy, setBusy] = useState(false);
  const recognition = useRef(null), strings = labels[lang];
  useEffect(() => () => { recognition.current?.abort(); window.speechSynthesis?.cancel(); }, []);
  const add = (role, content) => setMessages((previous) => [...previous, { role, content }]);
  async function ask(event) {
    event.preventDefault();
    const input = text.trim();
    if (!input || busy) return;
    setText(""); add("user", input);
    const candidate = transactionDraft(input);
    if (candidate) { setDraft(candidate); add("assistant", strings.draft); return; }
    const q = input.toLowerCase();
    if (/(weather|mausam|mosam|موسم)/i.test(q)) {
      if (!farmId) { add("assistant", strings.chooseFarm); return; }
      setBusy(true);
      try {
        const result = await api("weather/" + encodeURIComponent(farmId));
        add("assistant", result.error || `${result.source || "Weather"} · ${result.current?.temperature_2m ?? "—"} °C · ${result.current?.relative_humidity_2m ?? "—"}% · ${result.updated || result.current?.time || "—"}`);
      } catch { add("assistant", strings.error); } finally { setBusy(false); }
    } else if (/(farm|land|khet|کھیت|زمین)/i.test(q)) {
      add("assistant", state.farms.length ? state.farms.map((f) => `${f.name} · ${f.district} · ${f.acres} ac`).join("\n") : "No farms recorded.");
    } else if (/(price|mandi|rate|بھاؤ|نرخ|قیمت|منڈی)/i.test(q)) {
      const crop = [...new Set(state.prices.map((p) => p.crop))].find((name) => q.includes(name.toLowerCase()));
      const rows = (crop ? state.prices.filter((p) => p.crop === crop) : state.prices).slice(0, 5);
      add("assistant", rows.length ? rows.map((p) => `${p.crop} · ${p.market} · ${money(p.price)}/kg · ${p.date} · ${p.source}`).join("\n") : "No market prices available.");
    } else if (/(plan|recommend|crop|فصل|منصوب)/i.test(q)) {
      const plan = state.plans[0];
      add("assistant", plan?.results?.length ? plan.results.map((p) => `${p.crop} · ${p.score}/100 · ${p.method} · ${p.reason || ""}`).join("\n") : "No saved crop plans.");
    } else if (/(machin|tractor|harvest|مشین|ٹریکٹر)/i.test(q)) {
      const rows = state.machines.filter((m) => q.includes(m.name.toLowerCase()) || q.includes("machinery") || q.includes("مشین")).slice(0, 5);
      add("assistant", rows.length ? rows.map((m) => `${m.name} · ${m.district} · ${money(m.rate)}/${m.unit}`).join("\n") : "No matching listings.");
    } else add("assistant", strings.generic);
  }
  function startListening() {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) { add("assistant", strings.noSpeech); return; }
    try {
      const session = new Speech(); recognition.current = session; session.lang = languages[lang]; session.interimResults = false;
      session.onresult = (event) => setText(event.results[0][0].transcript);
      session.onerror = () => { setListening(false); add("assistant", strings.noSpeech); };
      session.onend = () => setListening(false);
      session.start(); setListening(true);
    } catch { setListening(false); add("assistant", strings.noSpeech); }
  }
  function read(content) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { add("assistant", strings.noSpeech); return; }
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(content); speech.lang = languages[lang]; window.speechSynthesis.speak(speech);
  }
  async function confirm(event) {
    event.preventDefault();
    if (!draft.farmId || !draft.type || !draft.category.trim() || !draft.payment || !draft.date || !(Number(draft.amount) > 0)) { add("assistant", strings.incomplete); return; }
    setBusy(true);
    try { await save("transactions", { ...draft, amount: Number(draft.amount) }); setDraft(null); add("assistant", strings.saved); }
    catch { add("assistant", strings.error); } finally { setBusy(false); }
  }
  return <aside className="saathi" aria-label={strings.title} dir={lang === "en" ? "ltr" : "rtl"}>
    {!open ? <button type="button" onClick={() => setOpen(true)} aria-label={strings.title}><Mic size={19} /> {strings.title}</button> :
    <section className="saathi-panel">
      <div className="saathi-heading"><strong>{strings.title}</strong><button type="button" className="plain" aria-label={strings.close} onClick={() => setOpen(false)}><X size={18}/></button></div>
      <p>{strings.intro}</p>
      <label>Language / زبان <select value={lang} onChange={(e) => setLang(e.target.value)}><option value="en">English</option><option value="ur">اردو</option><option value="pa">پنجابی</option></select></label>
      <label>{strings.farm} <select value={farmId} onChange={(e) => setFarmId(e.target.value)}><option value="">{strings.select}</option>{state.farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
      <div className="saathi-conversation" aria-live="polite">{messages.map((m, i) => <div className={"saathi-bubble " + m.role} key={i}><span>{m.content}</span>{m.role === "assistant" && <button type="button" className="plain" aria-label={strings.listen} onClick={() => read(m.content)}><Volume2 size={16}/></button>}</div>)}</div>
      <form onSubmit={ask}><label>{strings.message}<input value={text} onChange={(e) => setText(e.target.value)}/></label><button type="button" aria-label={strings.speak} aria-pressed={listening} onClick={startListening}><Mic size={18}/></button><button type="submit" disabled={busy || !text.trim()}><Send size={18}/>{strings.send}</button></form>
      {draft && <form className="saathi-draft" onSubmit={confirm}><h3>{strings.draft}</h3>
        <label>{strings.farm}<select value={draft.farmId} required onChange={(e) => setDraft({...draft, farmId:e.target.value})}><option value="">{strings.select}</option>{state.farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
        <label>{strings.type}<select value={draft.type} required onChange={(e) => setDraft({...draft,type:e.target.value})}><option value="">{strings.select}</option><option value="expense">{strings.expense}</option><option value="income">{strings.income}</option></select></label>
        <label>{strings.amount}<input type="number" step=".01" min=".01" required value={draft.amount} onChange={(e) => setDraft({...draft,amount:e.target.value})}/></label>
        <label>{strings.category}<input required value={draft.category} onChange={(e) => setDraft({...draft,category:e.target.value})}/></label>
        <label>{lang === "en" ? "Description" : "تفصیل"}<input value={draft.description} onChange={(e) => setDraft({...draft,description:e.target.value})}/></label>
        <label>{strings.date}<input type="date" required value={draft.date} onChange={(e) => setDraft({...draft,date:e.target.value})}/></label>
        <label>{strings.payment}<select value={draft.payment} required onChange={(e) => setDraft({...draft,payment:e.target.value})}><option value="">{strings.select}</option><option value="paid">{strings.paid}</option><option value="pending">{strings.pending}</option></select></label>
        <button type="submit" disabled={busy}>{strings.confirm}</button><button type="button" className="plain" onClick={() => setDraft(null)}>{strings.discard}</button>
      </form>}
    </section>}
  </aside>;
}
