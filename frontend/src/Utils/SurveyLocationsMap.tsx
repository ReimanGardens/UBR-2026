import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Custom marker icon
const customIcon = L.divIcon({
  html: `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="8" fill="#2d5016" stroke="#fff" stroke-width="1.5"/>
      <circle cx="12" cy="12" r="3" fill="#fff"/>
    </svg>
  `,
  iconSize: [24, 24],
  className: 'custom-marker'
});

const SurveyLocationsMap = ({ surveyId }) => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await fetch(`/api/surveys/${surveyId}/locations`);
        if (!response.ok) throw new Error('Failed to fetch locations');
        const data = await response.json();
        setLocations(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchLocations();
  }, [surveyId]);

  if (loading) return <div style={{ padding: '20px' }}>Loading map...</div>;
  if (error) return <div style={{ padding: '20px', color: 'red' }}>Error: {error}</div>;
  if (!locations.length) return <div style={{ padding: '20px' }}>No location data available</div>;

  // Calculate map center and bounds
  const lats = locations.map(l => l.latitude);
  const lons = locations.map(l => l.longitude);
  const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2;
  const centerLon = (Math.min(...lons) + Math.max(...lons)) / 2;

  // Create path line
  const pathLine = locations.map(l => [l.latitude, l.longitude]);

  return (
    <div style={{ width: '100%', height: '500px', borderRadius: '8px', overflow: 'hidden' }}>
      <MapContainer
        center={[centerLat, centerLon]}
        zoom={15}
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />
        <Polyline positions={pathLine} color="blue" weight={3} />
        {locations.map((loc, idx) => (
          <Marker key={idx} position={[loc.latitude, loc.longitude]} icon={customIcon}>
            <Popup>
              Offset: {loc.timeOffset}s<br />Lat: {loc.latitude.toFixed(6)}<br />Lon: {loc.longitude.toFixed(6)}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default SurveyLocationsMap;
