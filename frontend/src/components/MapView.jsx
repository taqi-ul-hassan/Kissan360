import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function MapView({ farm }) {
  const ref = useRef();
  useEffect(() => {
    const map = L.map(ref.current).setView([+farm.lat, +farm.lng], 12);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);
    L.circleMarker([+farm.lat, +farm.lng]).addTo(map);
    return () => map.remove();
  }, [farm.lat, farm.lng]);
  return <div style={{ height: 230 }} ref={ref} />;
}
