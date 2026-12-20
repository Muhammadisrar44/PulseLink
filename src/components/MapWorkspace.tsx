import React, { useEffect, useRef, useState } from 'react';
import { Crosshair, MapPin, Navigation, Route } from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { SectorType } from '../types/pulselink';

interface LeafletCircleMarker {
  bindPopup: (html: string) => LeafletCircleMarker;
  addTo: (target: unknown) => LeafletCircleMarker;
}

interface LeafletPolyline {
  bindPopup: (html: string) => LeafletPolyline;
  addTo: (target: unknown) => LeafletPolyline;
}

interface LeafletLayerGroup {
  addTo: (map: unknown) => LeafletLayerGroup;
  clearLayers: () => void;
  addLayer: (layer: unknown) => void;
}

interface LeafletMapInstance {
  setView: (coords: [number, number], zoom: number) => void;
  remove: () => void;
}

interface LeafletGlobal {
  map: (el: HTMLElement, opts?: Record<string, unknown>) => LeafletMapInstance;
  tileLayer: (url: string, opts?: Record<string, unknown>) => {
    addTo: (map: unknown) => void;
  };
  circleMarker: (coords: [number, number], opts?: Record<string, unknown>) => LeafletCircleMarker;
  polyline: (latlngs: [number, number][], opts?: Record<string, unknown>) => LeafletPolyline;
  layerGroup: () => LeafletLayerGroup;
}

declare global {
  interface Window {
    L?: LeafletGlobal;
  }
}

function loadLeafletScript(): Promise<LeafletGlobal | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.L) return Promise.resolve(window.L);

  const existingScript = document.querySelector('script[data-leaflet="true"]');
  if (existingScript) {
    return new Promise((resolve) => {
      existingScript.addEventListener('load', () => resolve(window.L ?? null));
      existingScript.addEventListener('error', () => resolve(null));
    });
  }

  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
  document.head.appendChild(css);

  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.setAttribute('data-leaflet', 'true');
    script.onload = () => resolve(window.L ?? null);
    script.onerror = () => resolve(null);
    document.body.appendChild(script);
  });
}

function toEnglishOnlyLabel(input: string): string {
  return input.replace(/[^\x20-\x7E]/g, '').trim() || 'Location';
}

export const MapWorkspace: React.FC = () => {
  const {
    sortedCenters,
    roads,
    cities,
    activeLocationLabel,
    setActiveLocationByCity,
    selectedBloodGroup,
    userCoords,
    gpsStatus,
    hasCustomLocation,
    locateUser,
    openChatWithCenter
  } = usePulse();

  const [sectorFilter, setSectorFilter] = useState<'ALL' | SectorType>('ALL');
  const [cityPickerQuery, setCityPickerQuery] = useState<string>('');
  const [showRoads, setShowRoads] = useState<boolean>(true);
  const [mapReady, setMapReady] = useState<boolean>(
    Boolean(typeof window !== 'undefined' && window.L)
  );

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<LeafletMapInstance | null>(null);
  const markersLayerRef = useRef<LeafletLayerGroup | null>(null);

  const visibleCenters = sortedCenters.filter((c) =>
    sectorFilter === 'ALL' ? true : c.sector === sectorFilter
  );

  const filteredCities = cities
    .filter((c) => {
      const q = cityPickerQuery.trim().toLowerCase();
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.district.toLowerCase().includes(q);
    })
    .slice(0, 12);

  useEffect(() => {
    let active = true;
    const container = mapContainerRef.current;
    if (!container) return;

    loadLeafletScript().then((L) => {
      if (!active || !L || !mapContainerRef.current) return;
      setMapReady(true);

      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current, { zoomControl: true });
        map.setView([userCoords.lat, userCoords.lng], 6);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: 'OpenStreetMap Pakistan (English Labels)',
          maxZoom: 19
        }).addTo(map);
        markersLayerRef.current = L.layerGroup().addTo(map);
        mapInstanceRef.current = map;
      } else {
        mapInstanceRef.current.setView([userCoords.lat, userCoords.lng], hasCustomLocation ? 11 : 6);
      }

      const layerGroup = markersLayerRef.current;
      if (!layerGroup) return;
      layerGroup.clearLayers();

      if (showRoads) {
        roads.forEach((road) => {
          L.polyline(road.points, {
            color: road.type === 'Highway / Motorway' ? '#2563eb' : '#d97706',
            weight: road.type === 'Highway / Motorway' ? 4 : 3,
            opacity: 0.8
          })
            .bindPopup(
              `<strong>${toEnglishOnlyLabel(road.name)}</strong><br/><span>${toEnglishOnlyLabel(road.cityOrRegion)}</span>`
            )
            .addTo(layerGroup);
        });
      }

      L.circleMarker([userCoords.lat, userCoords.lng], {
        radius: 8,
        color: '#1d4ed8',
        fillColor: '#3b82f6',
        fillOpacity: 0.92,
        weight: 2
      })
        .bindPopup(`<strong>Active Location: ${toEnglishOnlyLabel(activeLocationLabel)}</strong>`)
        .addTo(layerGroup);

      visibleCenters.forEach((center, index) => {
        const units =
          selectedBloodGroup === 'ALL'
            ? Object.values(center.availableUnits).reduce((acc, n) => acc + (n ?? 0), 0)
            : (center.availableUnits[selectedBloodGroup] ?? 0);

        const fillColor =
          center.sector === 'PRCS / Humanitarian'
            ? '#16a34a'
            : center.sector === 'Government'
              ? '#dc2626'
              : center.sector === 'School / Campus'
                ? '#0284c7'
                : '#7c3aed';

        L.circleMarker([center.lat, center.lng], {
          radius: 10,
          color: '#111827',
          fillColor,
          fillOpacity: 0.92,
          weight: 2
        })
          .bindPopup(
            `<strong>#${index + 1} ${toEnglishOnlyLabel(center.name)}</strong><br/>` +
              `<span>${toEnglishOnlyLabel(center.sector)} &bull; ${toEnglishOnlyLabel(center.city)}</span><br/>` +
              `<span>${toEnglishOnlyLabel(center.streetAddress)}</span><br/>` +
              `<strong>Matching Units: ${units}</strong>`
          )
          .addTo(layerGroup);
      });
    });

    return () => {
      active = false;
    };
  }, [
    visibleCenters,
    roads,
    showRoads,
    selectedBloodGroup,
    userCoords.lat,
    userCoords.lng,
    hasCustomLocation,
    activeLocationLabel
  ]);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <section className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Navigation size={18} color="var(--accent-primary)" />
          <div>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
              Pakistan Map — Hospitals, PRCS, Campuses, Roads &amp; {cities.length} Cities
            </h2>
            <div
              style={{
                fontSize: 12,
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: 4
              }}
            >
              <MapPin size={12} />
              <span>
                Active Location: <strong>{activeLocationLabel}</strong> &bull; {gpsStatus} (
                {userCoords.lat.toFixed(4)}, {userCoords.lng.toFixed(4)})
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`pill ${showRoads ? 'active' : ''}`}
            onClick={() => setShowRoads((prev) => !prev)}
          >
            <Route size={13} style={{ marginRight: 4 }} />
            Roads &amp; Motorways
          </button>

          <button type="button" className="btn btn-secondary" onClick={locateUser}>
            <Crosshair size={14} />
            <span>Locate Me</span>
          </button>
        </div>
      </div>

      {/* Clickable Active Location Switcher across 500+ Pakistan Cities */}
      <div
        style={{
          padding: 10,
          borderRadius: 8,
          background: 'var(--bg-elevated)',
          display: 'flex',
          flexDirection: 'column',
          gap: 8
        }}
      >
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', fontSize: 12 }}>
          <strong>Set Active Location (Click City):</strong>
          <input
            type="text"
            className="input"
            style={{ minWidth: 210 }}
            value={cityPickerQuery}
            onChange={(e) => setCityPickerQuery(e.target.value)}
            placeholder={`Filter ${cities.length} Pakistan cities...`}
          />
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {filteredCities.map((c) => {
            const isActive = activeLocationLabel.toLowerCase().startsWith(c.name.toLowerCase());
            return (
              <button
                key={c.id}
                type="button"
                className={`pill ${isActive ? 'active' : ''}`}
                onClick={() => setActiveLocationByCity(c.name)}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {(['ALL', 'Government', 'Private', 'PRCS / Humanitarian', 'School / Campus'] as const).map(
          (sec) => (
            <button
              key={sec}
              type="button"
              className={`pill ${sectorFilter === sec ? 'active' : ''}`}
              onClick={() => setSectorFilter(sec)}
            >
              {sec === 'ALL' ? 'All Facilities' : sec}
            </button>
          )
        )}
      </div>

      <div
        ref={mapContainerRef}
        style={{
          width: '100%',
          height: 360,
          borderRadius: 10,
          overflow: 'hidden',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-subtle)',
          position: 'relative',
          zIndex: 1
        }}
      >
        {!mapReady && (
          <div style={{ padding: 16, fontSize: 12, color: 'var(--text-secondary)' }}>
            Loading Pakistan blood bank, campus &amp; road network map...
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {visibleCenters.map((c) => (
          <button
            key={c.id}
            type="button"
            className="pill"
            onClick={() => openChatWithCenter(c.id)}
          >
            {c.name} ({c.city})
          </button>
        ))}
      </div>
    </section>
  );
};
