import React, { useEffect, useState } from "react";

const categories = ["Wheat cultivation", "Rice cultivation", "Fertilizer application", "Irrigation", "Pest management", "Crop harvesting", "Machinery operation", "Soil management"];
const translations = {"Wheat cultivation":"گندم کی کاشت", "Rice cultivation":"چاول کی کاشت", "Fertilizer application":"کھاد کا استعمال", "Irrigation":"آبپاشی", "Pest management":"کیڑوں کی روک تھام", "Crop harvesting":"فصل کی کٹائی", "Machinery operation":"مشینری کا استعمال", "Soil management":"مٹی کی دیکھ بھال"};

export default function VideoLibrary({ language }) {
  const [videos, setVideos] = useState([]), [category, choose] = useState(""), [error, setError] = useState("");
  const [history, setHistory] = useState(() => { try { return JSON.parse(localStorage.getItem("kissan360.videoHistory") || "[]"); } catch { return []; } });
  const ur = language === "ur";
  useEffect(() => { let active = true; fetch("/media/library.json").then(r => { if (!r.ok) throw Error(); return r.json(); }).then(data => { if (active) setVideos(Array.isArray(data) ? data.filter(v => typeof v.id === "string" && typeof v.title === "string" && typeof v.src === "string" && v.src.startsWith("/media/")) : []); }).catch(() => active && setError(ur ? "ویڈیو فہرست دستیاب نہیں۔" : "Video library is unavailable.")); return () => { active = false; }; }, [ur]);
  function remember(id) { const next = [id, ...history.filter(item => item !== id)].slice(0, 30); setHistory(next); try { localStorage.setItem("kissan360.videoHistory", JSON.stringify(next)); } catch {} }
  return <section><p>{ur ? "زرعی ویڈیوز اور ان کے ذرائع دیکھیں۔" : "Explore agricultural videos and review their sources."}</p>
    <label>{ur ? "زمرہ" : "Category"}<select value={category} onChange={e => choose(e.target.value)}><option value="">{ur ? "تمام زمرے" : "All categories"}</option>{categories.map(c => <option key={c} value={c}>{ur ? translations[c] : c}</option>)}</select></label>
    {error && <p role="alert">{error}</p>}
    {!videos.length && !error && <article><h2>{ur ? "ابھی کوئی ویڈیو موجود نہیں" : "No videos have been added yet"}</h2><p>{ur ? "اجازت یافتہ ویڈیوز شامل ہونے کے بعد یہاں دکھائی جائیں گی۔" : "Licensed videos will appear here when an administrator adds them."}</p></article>}
    {videos.filter(v => !category || v.category === category).map(v => <article key={v.id}><h2>{v.title}</h2><p>{v.description}</p><p>{ur ? "ماخذ" : "Source"} · {v.source || "—"} {history.includes(v.id) && (ur ? "· پہلے دیکھی گئی" : "· Previously played")}</p><video controls preload="metadata" poster={v.thumbnail?.startsWith("/media/") ? v.thumbnail : undefined} onPlay={() => remember(v.id)} src={v.src} style={{width:"100%",maxWidth:720}}>{Array.isArray(v.subtitles) && v.subtitles.filter(s => s.src?.startsWith("/media/")).map(s => <track key={s.src} kind="subtitles" src={s.src} srcLang={s.language} label={s.label} />)}</video></article>)}
  </section>;
}
