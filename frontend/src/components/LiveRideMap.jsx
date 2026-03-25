import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Card } from './UI';

const DEFAULT_CENTER = [28.6139, 77.209];

const baseIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const driverIcon = new L.DivIcon({
  className: 'driver-marker',
  html: '<div style="width:22px;height:22px;border-radius:50%;background:#2563eb;border:2px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 11]
});

function FitMap({ points }) {
  const map = useMap();

  useEffect(() => {
    if (!points.length) return;

    if (points.length === 1) {
      map.setView(points[0], 14);
      return;
    }

    map.fitBounds(points, { padding: [40, 40] });
  }, [map, points]);

  return null;
}

const toLatLng = (coords) => {
  if (!coords || coords.lat === undefined || coords.lng === undefined) return null;
  return [coords.lat, coords.lng];
};

const LiveRideMap = ({ pickupCoords, dropCoords, driverLocation }) => {
  const pickupPoint = toLatLng(pickupCoords);
  const dropPoint = toLatLng(dropCoords);
  const driverPoint = toLatLng(driverLocation);

  const points = useMemo(
    () => [pickupPoint, dropPoint, driverPoint].filter(Boolean),
    [pickupPoint, dropPoint, driverPoint]
  );

  if (!points.length) {
    return (
      <Card className="mb-8 h-64 flex items-center justify-center bg-gradient-to-br from-blue-100 to-cyan-100">
        <p className="text-slate-700 font-medium">Waiting for map coordinates...</p>
      </Card>
    );
  }

  return (
    <Card className="mb-8 p-3">
      <div className="h-72 w-full rounded-xl overflow-hidden border border-slate-200">
        <MapContainer center={DEFAULT_CENTER} zoom={13} className="h-full w-full" scrollWheelZoom>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {pickupPoint && (
            <Marker position={pickupPoint} icon={baseIcon}>
              <Popup>Pickup</Popup>
            </Marker>
          )}

          {dropPoint && (
            <Marker position={dropPoint} icon={baseIcon}>
              <Popup>Drop</Popup>
            </Marker>
          )}

          {driverPoint && (
            <Marker position={driverPoint} icon={driverIcon}>
              <Popup>Driver</Popup>
            </Marker>
          )}

          {driverPoint && dropPoint && (
            <Polyline positions={[driverPoint, dropPoint]} pathOptions={{ color: '#2563eb', weight: 4 }} />
          )}

          <FitMap points={points} />
        </MapContainer>
      </div>
    </Card>
  );
};

export default LiveRideMap;
