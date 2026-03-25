import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion } from 'framer-motion';
import { LocateFixed, MapPin, Navigation } from 'lucide-react';
import { Button, Card } from './UI';

const DEFAULT_CENTER = [28.6139, 77.2090];
const TILE_PROVIDERS = [
  {
    name: 'OpenStreetMap',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  },
  {
    name: 'Carto Light',
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
  },
  {
    name: 'OpenTopoMap',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution:
      'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }
];

const pickupIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
  className: 'pickup-marker'
});

const dropIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
  className: 'drop-marker'
});

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(event) {
      const { lat, lng } = event.latlng;
      onMapClick(lat, lng);
    }
  });

  return null;
}

function FitBounds({ bounds }) {
  const map = useMap();

  useEffect(() => {
    if (bounds) {
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [map, bounds]);

  return null;
}

const geolocateCurrentPosition = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not available in this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0
    });
  });

const OpenStreetMapPicker = ({
  onPickupChange,
  onDropChange,
  onDistanceChange,
  onPickupCoordsChange,
  onDropCoordsChange
}) => {
  const [selectedLocation, setSelectedLocation] = useState('pickup');
  const [pickupMarker, setPickupMarker] = useState(null);
  const [dropMarker, setDropMarker] = useState(null);
  const [routePath, setRoutePath] = useState([]);
  const [addressLoading, setAddressLoading] = useState(false);
  const [mapError, setMapError] = useState('');
  const [tileProviderIndex, setTileProviderIndex] = useState(0);

  const activeTileProvider = TILE_PROVIDERS[tileProviderIndex];

  const mapBounds = useMemo(() => {
    if (!pickupMarker || !dropMarker) return null;
    return [
      [pickupMarker.lat, pickupMarker.lng],
      [dropMarker.lat, dropMarker.lng]
    ];
  }, [pickupMarker, dropMarker]);

  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
      );
      const data = await response.json();
      return data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    } catch {
      return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    }
  };

  const fetchRoute = async (origin, destination) => {
    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;
      const response = await fetch(url);
      const data = await response.json();
      const route = data?.routes?.[0];

      if (!route) {
        throw new Error('No route found');
      }

      const path = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
      const km = Math.max(1, Math.round((route.distance / 1000) * 10) / 10);

      setRoutePath(path);
      onDistanceChange(km);
      setMapError('');
    } catch {
      setMapError('Unable to calculate route right now. Please try nearby points.');
      setRoutePath([]);
    }
  };

  const updatePoint = async (type, lat, lng) => {
    setAddressLoading(true);
    const address = await reverseGeocode(lat, lng);

    if (type === 'pickup') {
      const marker = { lat, lng, address };
      setPickupMarker(marker);
      onPickupChange(address);
      onPickupCoordsChange?.({ lat, lng });
      setSelectedLocation('drop');

      if (dropMarker) {
        await fetchRoute(marker, dropMarker);
      }
    } else {
      const marker = { lat, lng, address };
      setDropMarker(marker);
      onDropChange(address);
      onDropCoordsChange?.({ lat, lng });
      setSelectedLocation('pickup');

      if (pickupMarker) {
        await fetchRoute(pickupMarker, marker);
      }
    }

    setAddressLoading(false);
  };

  const useCurrentLocation = async () => {
    try {
      const position = await geolocateCurrentPosition();
      await updatePoint('pickup', position.coords.latitude, position.coords.longitude);
    } catch {
      setMapError('Unable to detect current location. Check browser location permission.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-4"
    >
      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h3 className="text-lg font-semibold text-slate-900">Select Locations</h3>
          <div className="flex items-center gap-2">
            <p className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
              {selectedLocation === 'pickup' ? 'Click to select Pickup' : 'Click to select Drop'}
            </p>
            <Button type="button" size="sm" variant="secondary" onClick={useCurrentLocation} className="flex items-center gap-1">
              <LocateFixed size={14} />
              Use Current
            </Button>
          </div>
        </div>

        <div className="h-[400px] w-full rounded-xl overflow-hidden border border-slate-200">
          <MapContainer center={DEFAULT_CENTER} zoom={13} className="h-full w-full" scrollWheelZoom>
            <TileLayer
              key={activeTileProvider.name}
              attribution={activeTileProvider.attribution}
              url={activeTileProvider.url}
              eventHandlers={{
                tileerror: () => {
                  setTileProviderIndex((prev) => Math.min(prev + 1, TILE_PROVIDERS.length - 1));
                }
              }}
            />

            <MapClickHandler onMapClick={(lat, lng) => updatePoint(selectedLocation, lat, lng)} />

            {pickupMarker && (
              <Marker position={[pickupMarker.lat, pickupMarker.lng]} icon={pickupIcon}>
                <Popup>
                  <strong>Pickup</strong>
                  <br />
                  {pickupMarker.address}
                </Popup>
              </Marker>
            )}

            {dropMarker && (
              <Marker position={[dropMarker.lat, dropMarker.lng]} icon={dropIcon}>
                <Popup>
                  <strong>Drop</strong>
                  <br />
                  {dropMarker.address}
                </Popup>
              </Marker>
            )}

            {routePath.length > 1 && (
              <Polyline positions={routePath} pathOptions={{ color: '#16a34a', weight: 5, opacity: 0.8 }} />
            )}

            {mapBounds && <FitBounds bounds={mapBounds} />}
          </MapContainer>
        </div>

        {addressLoading && <p className="text-sm text-slate-600">Getting address details...</p>}

        {mapError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{mapError}</p>
          </div>
        )}
      </Card>

      {(pickupMarker || dropMarker) && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {pickupMarker && (
            <Card className="p-3 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
              <div className="flex items-start gap-2">
                <MapPin size={18} className="text-green-600 mt-1 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-600 mb-1">Pickup</p>
                  <p className="text-xs text-slate-700 line-clamp-2">{pickupMarker.address}</p>
                </div>
              </div>
            </Card>
          )}

          {dropMarker && (
            <Card className="p-3 bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200">
              <div className="flex items-start gap-2">
                <Navigation size={18} className="text-blue-600 mt-1 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-600 mb-1">Drop</p>
                  <p className="text-xs text-slate-700 line-clamp-2">{dropMarker.address}</p>
                </div>
              </div>
            </Card>
          )}
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="p-3 bg-blue-50 border border-blue-200 rounded-lg"
      >
        <p className="text-xs text-blue-700">
          Tip: Click on map to select {selectedLocation === 'pickup' ? 'pickup' : 'drop'} point. Distance updates automatically from route.
        </p>
      </motion.div>
    </motion.div>
  );
};

export default OpenStreetMapPicker;
