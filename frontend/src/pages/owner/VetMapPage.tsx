import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Map as MapIcon } from "lucide-react";
import { api } from "../../api/client";
import { SkeletonBlock } from "../../components/Skeleton";

// Vite ile Leaflet'in varsayılan pin ikonu doğru yüklenmez, elle CDN üzerinden ayarlıyoruz
const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface Vet {
  id: string;
  fullName: string;
  vetProfile: {
    specialty: string | null;
    clinicName: string | null;
    address: string | null;
    latitude: number | null;
    longitude: number | null;
  } | null;
}

const DEFAULT_CENTER: [number, number] = [41.0082, 28.9784]; // İstanbul, hiç konum yoksa varsayılan

function FitToMarkers({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 0) {
      map.fitBounds(points, { padding: [40, 40], maxZoom: 14 });
    }
  }, [points, map]);
  return null;
}

export function VetMapPage() {
  const [vets, setVets] = useState<Vet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/vets").then(({ data }) => {
      setVets(data.vets);
      setLoading(false);
    });
  }, []);

  const located = vets.filter(
    (v) => v.vetProfile?.latitude != null && v.vetProfile?.longitude != null
  );
  const points: [number, number][] = located.map((v) => [
    v.vetProfile!.latitude!,
    v.vetProfile!.longitude!,
  ]);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Harita</h1>
        <p className="text-sm text-gray-400 mt-0.5">Yakınındaki veterinerleri haritada gör</p>
      </div>

      {loading ? (
        <SkeletonBlock className="w-full" style={{ height: 420 }} />
      ) : (
        <>
          <div className="rounded-2xl overflow-hidden border border-emerald-100 shadow-sm" style={{ height: 420 }}>
            <MapContainer center={DEFAULT_CENTER} zoom={12} style={{ height: "100%", width: "100%" }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <FitToMarkers points={points} />
              {located.map((v) => (
                <Marker
                  key={v.id}
                  position={[v.vetProfile!.latitude!, v.vetProfile!.longitude!]}
                  icon={markerIcon}
                >
                  <Popup>
                    <p className="font-medium">{v.fullName}</p>
                    <p className="text-xs text-gray-500">{v.vetProfile?.clinicName}</p>
                    <Link to={`/vets/${v.id}`} className="text-xs text-emerald-600 underline">
                      Profili gör
                    </Link>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

          {located.length === 0 && (
            <div className="mt-4 flex items-center gap-2 text-sm text-gray-400 bg-white border border-dashed border-emerald-200 rounded-xl px-4 py-3">
              <MapIcon className="w-4 h-4" />
              Henüz konumunu paylaşan veteriner yok.
            </div>
          )}
        </>
      )}
    </div>
  );
}
