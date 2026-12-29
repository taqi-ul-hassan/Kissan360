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
