import React, { useState } from "react";

// The server stores reports and grants access only to the farmer and administrators.
export default function CropVideoDoctor({ state, save, run, t }) {
  const [farmId, setFarm] = useState(state.farms[0]?.id || "");
  const [crop, setCrop] = useState("");
  const [description, setDescription] = useState("");
  const [video, setVideo] = useState(null);
  const [progress, setProgress] = useState(null);
  const [responses, setResponses] = useState({});
  const admin = state.user?.role === "admin";

  function upload(file) {
    return new Promise((resolve, reject) => {
      const request = new XMLHttpRequest(), data = new FormData();
      data.append("file", file);
      request.open("POST", "/api/video-upload");
      request.upload.onprogress = event => event.lengthComputable && setProgress(Math.round(event.loaded * 100 / event.total));
      request.onerror = () => reject(Error(t("Upload failed")));
      request.onload = () => {
        try {
          const result = JSON.parse(request.responseText);
          if (request.status < 200 || request.status >= 300) return reject(Error(result.error || t("Upload failed")));
          resolve(result.url);
        } catch { reject(Error(t("Upload failed"))); }
      };
      request.send(data);
    });
  }
  async function submit(event) {
    event.preventDefault();
    await run(async () => {
      try {
        const url = await upload(video);
        await save("crop-reports", { farmId, crop, description, video: url });
        setCrop(""); setDescription(""); setVideo(null);
        event.target.reset();
      } finally { setProgress(null); }
    });
  }
  return <section>
    <p>{t("Reports are reviewed by an administrator. This service does not provide automated diagnosis.")}</p>
    {!admin && <article>
      <h2>{t("Submit a crop video")}</h2>
      {!state.farms.length ? <p>{t("Add a farm before submitting a report.")}</p> : <form onSubmit={submit}>
        <label>{t("Farm")}<select required value={farmId} onChange={e => setFarm(e.target.value)}>{state.farms.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
        <label>{t("Crop")}<input required maxLength={250} value={crop} onChange={e => setCrop(e.target.value)} /></label>
        <label>{t("Describe the problem")}<textarea required maxLength={2000} value={description} onChange={e => setDescription(e.target.value)} /></label>
        <label>{t("Crop video")}<input required type="file" accept="video/mp4,video/webm" onChange={e => setVideo(e.target.files[0])} /></label>
        <small>{t("MP4 or WebM, up to 40 MB and 90 seconds.")}</small>
        {progress !== null && <progress max="100" value={progress}>{progress}%</progress>}
        <button type="submit" disabled={!video || progress !== null}>{t("Submit report")}</button>
      </form>}
    </article>}
    <h2>{t("Crop reports")}</h2>
    {!state.cropReports?.length && <article>{t("No reports yet.")}</article>}
    {(state.cropReports || []).map(report => <article key={report.id}>
      <h3>{report.crop} · {report.status}</h3>
      <p>{report.description}</p>
      <video controls preload="metadata" src={report.video || `/api/files/${report.videoId}`} style={{width:"100%",maxWidth:560}} />
      {report.response && <p><strong>{t("Administrator response")}</strong> · {report.response}</p>}
      {admin && <form onSubmit={event => { event.preventDefault(); run(() => save(`crop-reports/${report.id}`, {status:"reviewed", response:responses[report.id]}, "PATCH")); }}>
        <label>{t("Administrator response")}<textarea required maxLength={2000} value={responses[report.id] || ""} onChange={event => setResponses({...responses, [report.id]:event.target.value})} /></label>
        <button>{t("Save response")}</button>
      </form>}
    </article>)}
  </section>;
}
