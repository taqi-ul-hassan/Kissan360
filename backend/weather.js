const places = {
  lahore: [31.52, 74.36],
  faisalabad: [31.45, 73.14],
  multan: [30.2, 71.47],
  sahiwal: [30.67, 73.1],
  okara: [30.81, 73.45],
  gujranwala: [32.19, 74.19],
  sheikhupura: [31.71, 73.99],
  bahawalpur: [29.4, 71.68],
  "rahim yar khan": [28.42, 70.3],
  hyderabad: [25.38, 68.37],
  sukkur: [27.71, 68.86],
  larkana: [27.56, 68.21],
  mirpurkhas: [25.53, 69.01],
  peshawar: [34.01, 71.58],
  mardan: [34.2, 72.05],
  swabi: [34.12, 72.47],
  quetta: [30.18, 66.99],
  sibi: [29.55, 67.88],
  gilgit: [35.92, 74.31],
  muzaffarabad: [34.37, 73.47],
};
export async function weather(db, f) {
  const farmId = f.id,
    old = await db.weather.findUnique({ where: { farmId } });
  if (old && Date.now() - old.updatedAt < 1800000) return old.data;
  const point =
    f.data.lat != null && f.data.lng != null
      ? [f.data.lat, f.data.lng]
      : places[f.district.toLowerCase()];
  if (!point) return { error: "Add coordinates for this district" };
  try {
    const q = new URLSearchParams({
      latitude: point[0],
      longitude: point[1],
      timezone: "Asia/Karachi",
      current:
        "temperature_2m,relative_humidity_2m,apparent_temperature,rain,wind_speed_10m",
      daily:
        "temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",
    });
    let r = await fetch("https://api.open-meteo.com/v1/forecast?" + q, {
      signal: AbortSignal.timeout(5500),
    });
    if (!r.ok) throw Error();
    const data = {
      ...(await r.json()),
      source: "Open-Meteo",
      updated: new Date().toISOString(),
    };
    await db.weather.upsert({
      where: { farmId },
      create: { farmId, data },
      update: { data },
    });
    return data;
  } catch {
    return old
      ? {
          ...old.data,
          source: "Cached Open-Meteo · " + old.updatedAt.toISOString(),
        }
      : { error: "Weather service unavailable. No cached forecast." };
  }
}
