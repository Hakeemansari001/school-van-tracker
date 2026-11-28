import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Navigation, School, MapPin, Compass, AlertCircle, Play, Pause, RefreshCw, Globe, Map as MapIcon } from 'lucide-react';

// Custom DivIcons for crisp styling without Vite asset path issues
const createVanIcon = (heading = 0) => {
  return L.divIcon({
    className: 'custom-van-pin',
    html: `
      <div style="
        width: 42px; 
        height: 42px; 
        background: #026ac8; 
        border: 3px solid #ffffff; 
        border-radius: 50%; 
        box-shadow: 0 4px 14px rgba(2, 106, 200, 0.45); 
        display: flex; 
        align-items: center; 
        justify-content: center;
        color: white;
        transform: rotate(${heading}deg);
        transition: transform 0.4s ease;
      ">
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.5 3c-.1.2-.1.4-.1.6v5.5c0 .6.4 1 1 1h2"/>
          <circle cx="7" cy="17" r="2"/>
          <path d="M9 17h6"/>
          <circle cx="17" cy="17" r="2"/>
        </svg>
      </div>
    `,
    iconSize: [42, 42],
    iconAnchor: [21, 21],
    popupAnchor: [0, -22]
  });
};

const createSchoolIcon = () => {
  return L.divIcon({
    className: 'custom-school-pin',
    html: `
      <div style="
        width: 38px; 
        height: 38px; 
        background: #0f172a; 
        border: 3px solid #ffffff; 
        border-radius: 12px; 
        box-shadow: 0 4px 12px rgba(15, 23, 42, 0.4); 
        display: flex; 
        align-items: center; 
        justify-content: center;
        color: white;
      ">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="m4 6 8-4 8 4"/>
          <path d="m18 10 4 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8l4-2"/>
          <path d="M14 22v-4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v4"/>
          <path d="M18 5v17"/>
          <path d="M6 5v17"/>
        </svg>
      </div>
    `,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -20]
  });
};

const createStopIcon = (index, isCompleted = false) => {
  return L.divIcon({
    className: 'custom-stop-pin',
    html: `
      <div style="
        width: 32px; 
        height: 32px; 
        background: ${isCompleted ? '#10b981' : '#f59e0b'}; 
        border: 2.5px solid #ffffff; 
        border-radius: 50%; 
        box-shadow: 0 3px 10px rgba(0,0,0,0.25); 
        display: flex; 
        align-items: center; 
        justify-content: center;
        color: white;
        font-weight: 700;
        font-size: 13px;
      ">
        ${index + 1}
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18]
  });
};

// Component to dynamically re-center map when coordinates change
const MapUpdater = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, zoom || map.getZoom(), { animate: true });
    }
  }, [center, zoom, map]);
  return null;
};

export const LiveMap = ({
  vanPosition = [27.8740, 69.2925],
  heading = 45,
  speed = 42,
  accuracy = 5,
  schoolPosition = [27.84176, 69.268575],
  schoolName = "Jeejal Aman Public Higher Secondary School (Bhittai Abad Ghotki)",
  pickupPoints = [],
  pathCoordinates = [],
  vanPlate = "GS-2024-GHOTKI",
  driverName = "Ustad Abdul Rasheed Chachar",
  lastUpdated = "Just now",
  isSimulated = false,
  onToggleSimulation,
  height = "520px",
  defaultMapMode = "satellite"
}) => {
  const [mapCenter, setMapCenter] = useState(vanPosition);
  const [mapMode, setMapMode] = useState(defaultMapMode);

  useEffect(() => {
    setMapCenter(vanPosition);
  }, [vanPosition[0], vanPosition[1]]);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-200/90 shadow-md bg-slate-900" style={{ height }}>
      {/* Top Floating Telemetry Overlay (Left) */}
      <div className="absolute top-4 left-4 z-20 flex flex-wrap gap-2 pointer-events-auto">
        <div className="bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl shadow-md border border-slate-200/80 flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <div className="text-xs">
            <span className="font-bold text-slate-800">{vanPlate}</span>
            <span className="mx-1.5 text-slate-300">|</span>
            <span className="text-slate-500">Speed: </span>
            <span className="font-semibold text-slate-700">{speed} km/h</span>
          </div>
        </div>

        {isSimulated && (
          <div className="bg-amber-500/90 text-white text-xs font-bold px-3 py-2 rounded-xl shadow-md flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4" />
            <span>DEMO GPS SIMULATION MODE</span>
          </div>
        )}
      </div>

      {/* Top Floating Controls (Right) - Satellite / Street Switcher & Simulation */}
      <div className="absolute top-4 right-4 z-20 pointer-events-auto flex flex-col sm:flex-row items-end sm:items-center gap-2">
        {/* Map Mode Selector */}
        <div className="bg-white/95 backdrop-blur-md p-1 rounded-xl shadow-md border border-slate-200/80 flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMapMode('satellite')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              mapMode === 'satellite'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
            title="Satellite view: Real earth/terrain imagery with road networks and place names"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Satellite Mode</span>
          </button>
          <button
            type="button"
            onClick={() => setMapMode('streets')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              mapMode === 'streets'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
            title="Street Map: Standard OpenStreetMap vector view"
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span>Street Map</span>
          </button>
        </div>

        {/* Control Switcher Overlay for Testing / Demo */}
        {onToggleSimulation && (
          <button
            type="button"
            onClick={onToggleSimulation}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 border ${
              isSimulated
                ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{isSimulated ? 'Switch to Device GPS' : 'Enable Demo GPS Mode'}</span>
          </button>
        )}
      </div>

      {/* Map Leaflet Container */}
      <MapContainer
        center={vanPosition}
        zoom={14}
        maxZoom={20}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <MapUpdater center={vanPosition} />
        
        {/* Dynamic Tile Layer (Satellite Hybrid vs OpenStreetMap) */}
        {mapMode === 'satellite' ? (
          <TileLayer
            key="satellite-hybrid"
            attribution='&copy; Google Maps (Satellite &amp; Road Hybrid)'
            url="https://{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
            subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
            maxZoom={20}
          />
        ) : (
          <TileLayer
            key="streets-osm"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />
        )}

        {/* Route Polyline with high contrast casing */}
        {pathCoordinates && pathCoordinates.length > 0 && (
          <>
            <Polyline
              positions={pathCoordinates}
              pathOptions={{
                color: mapMode === 'satellite' ? '#ffffff' : '#0f172a',
                weight: mapMode === 'satellite' ? 7 : 6,
                opacity: mapMode === 'satellite' ? 0.8 : 0.3,
              }}
            />
            <Polyline
              positions={pathCoordinates}
              pathOptions={{
                color: mapMode === 'satellite' ? '#00e5ff' : '#026ac8',
                weight: 4,
                opacity: 0.95,
                dashArray: '3, 6'
              }}
            />
          </>
        )}

        {/* Van Marker */}
        <Marker position={vanPosition} icon={createVanIcon(heading)}>
          <Popup>
            <div className="p-1 space-y-1 text-xs">
              <p className="font-bold text-sm text-slate-900">{vanPlate}</p>
              <p className="text-slate-600">Driver: <strong>{driverName}</strong></p>
              <p className="text-slate-600">Speed: <strong>{speed} km/h</strong></p>
              <p className="text-slate-600">GPS Accuracy: ±{accuracy}m</p>
              <p className="text-slate-400 text-[10px]">Updated: {lastUpdated}</p>
            </div>
          </Popup>
        </Marker>

        {/* School Location Marker */}
        {schoolPosition && (
          <Marker position={schoolPosition} icon={createSchoolIcon()}>
            <Popup>
              <div className="p-1 text-xs">
                <p className="font-bold text-sm text-slate-900">{schoolName}</p>
                <p className="text-slate-500">Destination: School Campus Main Gate</p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Pickup Points Markers */}
        {pickupPoints.map((point, idx) => (
          <Marker
            key={idx}
            position={[point.lat, point.lng]}
            icon={createStopIcon(idx, point.completed)}
          >
            <Popup>
              <div className="p-1 text-xs">
                <p className="font-bold text-slate-900">{point.name}</p>
                {point.students && (
                  <p className="text-slate-600 mt-1">
                    Students: <strong>{point.students.join(', ')}</strong>
                  </p>
                )}
                <p className="text-slate-500 text-[11px] mt-0.5">Scheduled: {point.time || 'N/A'}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Bottom Status bar */}
      <div className="absolute bottom-3 left-3 right-3 z-20 pointer-events-auto flex flex-col sm:flex-row items-center justify-between gap-2 bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-200/90 text-xs shadow-md">
        <div className="flex items-center gap-2 text-slate-600">
          <Navigation className="w-4 h-4 text-blue-600 animate-spin" style={{ animationDuration: '6s' }} />
          <span>Coordinates: <strong>{vanPosition[0]?.toFixed(5)}, {vanPosition[1]?.toFixed(5)}</strong></span>
        </div>
        <div className="flex items-center gap-4 text-slate-500">
          <span>Accuracy: <strong className="text-slate-700">±{accuracy}m</strong></span>
          <span>Last Telemetry: <strong className="text-slate-700">{lastUpdated}</strong></span>
        </div>
      </div>
    </div>
  );
};

export default LiveMap;
