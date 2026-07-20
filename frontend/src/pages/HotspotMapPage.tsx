import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../services/api';
import AppShell from '../components/AppShell';

const panelClass = 'rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.28)]';
const defaultCenter: [number, number] = [12.9716, 77.5946];

type HotspotPoint = {
  id: string;
  location: string;
  incidents: number;
  coords: [number, number];
};

const toNumber = (value: unknown): number | null => {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const HotspotMapPage = () => {
  const [hotspots, setHotspots] = useState<HotspotPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hotspotIcon, setHotspotIcon] = useState<L.Icon | null>(null);

  // Initialize icon after component mounts
  useEffect(() => {
    try {
      const icon = new L.Icon({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
      });
      setHotspotIcon(icon);
    } catch (err) {
      console.error('Failed to initialize Leaflet icon:', err);
    }
  }, []);

  useEffect(() => {
    api
      .get('/analytics/hotspots')
      .then((res) => {
        const rawHotspots = Array.isArray(res.data?.hotspots) ? res.data.hotspots : [];

        const normalizedHotspots = rawHotspots
          .map((hotspot: any, index: number): HotspotPoint | null => {
            const latitude = toNumber(hotspot?.latitude);
            const longitude = toNumber(hotspot?.longitude);

            if (latitude === null || longitude === null) {
              return null;
            }

            return {
              id: `${hotspot?.location || 'unknown'}-${index}`,
              location: hotspot?.location || 'Unknown location',
              incidents: Number.isFinite(Number(hotspot?.incidents)) ? Number(hotspot.incidents) : 0,
              coords: [latitude, longitude],
            };
          })
          .filter((hotspot: HotspotPoint | null): hotspot is HotspotPoint => hotspot !== null);

        setHotspots(normalizedHotspots);
      })
      .catch((requestError) => {
        console.error(requestError);
        setError('Unable to load hotspot data right now. Please try again.');
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className={panelClass}>
          <p className="text-sm uppercase tracking-[0.28em] text-sky-300/80">Geospatial response</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Crime Hotspot Map</h2>
          <p className="mt-2 text-slate-400 max-w-3xl">High-risk locations and incident clusters for Karnataka State Police response.</p>
        </div>

        <div className={panelClass}>
          {loading ? (
            <div className="flex h-[600px] items-center justify-center text-slate-400">Loading hotspot map...</div>
          ) : error ? (
            <div className="flex h-[600px] items-center justify-center text-slate-400">
              <div className="rounded-3xl border border-dashed border-red-600/60 bg-red-500/10 px-6 py-5 text-center">
                <p className="text-red-300 font-medium">Hotspot map is unavailable.</p>
                <p className="mt-2 text-sm text-red-200/80">{error}</p>
              </div>
            </div>
          ) : hotspots.length ? (
            <MapContainer center={hotspots[0]?.coords || defaultCenter} zoom={11} className="h-[600px] w-full rounded-3xl">
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {hotspots.map((hotspot) => (
                <Marker key={hotspot.id} position={hotspot.coords} icon={hotspotIcon || undefined}>
                  <Popup>
                    <div className="text-slate-900">
                      <h3 className="font-semibold">{hotspot.location}</h3>
                      <p>{hotspot.incidents} incidents</p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          ) : (
            <div className="flex h-[600px] items-center justify-center text-slate-400">
              <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900/60 px-6 py-5 text-center">
                <p className="text-slate-200 font-medium">No hotspot locations available.</p>
                <p className="mt-2 text-sm text-slate-500">Once incident coordinates are present, the map will plot them here.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};

export default HotspotMapPage;
