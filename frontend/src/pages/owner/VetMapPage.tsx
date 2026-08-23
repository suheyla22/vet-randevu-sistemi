import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Map as MapIcon, LocateFixed, Navigation, Stethoscope } from "lucide-react";
import { api } from "../../api/client";
import { SkeletonBlock } from "../../components/Skeleton";
import { distanceKm, formatDistance, directionsUrl } from "../../utils/distance";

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
  const [myLocation, setMyLocation] = useState<[number, number] | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    api.get("/vets").then(({ data }) => {
      setVets(data.vets);
      setLoading(false);
    });
  }, []);

  function useMyLocation() {
    if (!navigator.geolocation) {
      setLocationError("Tarayıcın konum özelliğini desteklemiyor.");
      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMyLocation([pos.coords.latitude, pos.coords.longitude]);
        setLocating(false);
      },
      () => {
        setLocationError("Konumuna erişilemedi. Tarayıcı izinlerini kontrol et.");
        setLocating(false);
      }
    );
  }

  const located = vets.filter(
    (v) => v.vetProfile?.latitude != null && v.vetProfile?.longitude != null
  );

  const sorted = useMemo(() => {
    const withDistance = located.map((v) => ({
      vet: v,
      distance: myLocation
        ? distanceKm(myLocation[0], myLocation[1], v.vetProfile!.latitude!, v.vetProfile!.longitude!)
        : null,
    }));
    if (myLocation) {
      withDistance.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
    }
    return withDistance;
  }, [located, myLocation]);

  const points: [number, number][] = located.map((v) => [
    v.vetProfile!.latitude!,
    v.vetProfile!.longitude!,
  ]);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6 flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Harita</h1>
          <p className="text-sm text-gray-400 mt-0.5">Yakınındaki veterinerleri haritada gör</p>
        </div>
        <button
          onClick={useMyLocation}
          disabled={locating}
          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-sm shadow-emerald-200 transition"
        >
          <LocateFixed className="w-4 h-4" />
          {locating ? "Konum alınıyor..." : myLocation ? "Konumu güncelle" : "En yakını bul"}
        </button>
      </div>

      {locationError && (
        <div className="mb-4 text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded-lg p-3">
          {locationError}
        </div>
      )}

      {loading ? (
        <SkeletonBlock className="w-full" style={{ height: 420 }} />
      ) : (
        <>
          <div className="rounded-2xl overflow-hidden border border-emerald-100 shadow-sm mb-4" style={{ height: 420 }}>
            <MapContainer center={DEFAULT_CENTER} zoom={12} style={{ height: "100%", width: "100%" }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <FitToMarkers points={myLocation ? [...points, myLocation] : points} />
              {myLocation && (
                <Marker position={myLocation}>
                  <Popup>Buradasın</Popup>
                </Marker>
              )}
              {sorted.map(({ vet: v, distance }) => (
                <Marker
                  key={v.id}
                  position={[v.vetProfile!.latitude!, v.vetProfile!.longitude!]}
                  icon={markerIcon}
                >
                  <Popup>
                    <p className="font-medium">{v.fullName}</p>
                    <p className="text-xs text-gray-500">{v.vetProfile?.clinicName}</p>
                    {distance != null && (
                      <p className="text-xs text-emerald-600 font-medium">{formatDistance(distance)} uzakta</p>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <Link to={`/vets/${v.id}`} className="text-xs text-emerald-600 underline">
                        Profili gör
                      </Link>
                      <a
                        href={directionsUrl(v.vetProfile!.latitude!, v.vetProfile!.longitude!)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-emerald-600 underline"
                      >
                        Yol tarifi
                      </a>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

          {located.length === 0 ? (
            <div className="flex items-center gap-2 text-sm text-gray-400 bg-white border border-dashed border-emerald-200 rounded-xl px-4 py-3">
              <MapIcon className="w-4 h-4" />
              Henüz konumunu paylaşan veteriner yok.
            </div>
          ) : (
            <div className="grid gap-2.5">
              {sorted.map(({ vet: v, distance }) => (
                <div
                  key={v.id}
                  className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                      <Stethoscope className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div>
                      <Link to={`/vets/${v.id}`} className="font-medium text-gray-800 hover:text-emerald-700 hover:underline">
                        {v.fullName}
                      </Link>
                      <p className="text-xs text-gray-400">
                        {v.vetProfile?.clinicName}
                        {distance != null && (
                          <span className="text-emerald-600 font-medium"> · {formatDistance(distance)} uzakta</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <a
                    href={directionsUrl(v.vetProfile!.latitude!, v.vetProfile!.longitude!)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-sm text-emerald-600 font-medium hover:underline shrink-0"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Yol tarifi
                  </a>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
