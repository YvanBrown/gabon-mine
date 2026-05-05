/**
 * Composant MapView - Carte Leaflet réutilisable avec zoom sur une zone spécifique
 */

import { useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  GeoJSON,
  LayersControl,
} from "react-leaflet";
import L from "leaflet";
import { Permit } from "@/types";

const permitIcon = L.divIcon({
  className: "",
  html: `<div style="width:22px;height:22px;border-radius:50%;background:#1f2937;border:3px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.35);"></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  popupAnchor: [0, -14],
});

interface MapViewProps {
  center?: [number, number];
  zoom?: number;
  permit?: Permit;
  height?: string;
  showControls?: boolean;
}

export function MapView({
  center = [0, 11.5],
  zoom = 6,
  permit,
  height = "400px",
}: MapViewProps) {
  const mapCenter: [number, number] = permit
    ? [permit.coordinates.lat, permit.coordinates.lng]
    : center;

  const mapZoom = permit ? 8 : zoom;

  const polygonStyle = useMemo(
    () => ({
      color: "#1f2937",
      weight: 2,
      fillColor: "#3b82f6",
      fillOpacity: 0.2,
    }),
    []
  );

  return (
    <div className="rounded-lg shadow-lg border overflow-hidden" style={{ height }}>
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        className="h-full w-full z-0"
        scrollWheelZoom
        zoomControl
      >
        <LayersControl position="topright">
          <LayersControl.BaseLayer checked name="Plan (OSM)">
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Satellite (Esri)">
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution="&copy; Esri"
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Topographique">
            <TileLayer
              url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://opentopomap.org">OpenTopoMap</a>'
            />
          </LayersControl.BaseLayer>
        </LayersControl>

        {permit && (
          <>
            <Marker
              position={[permit.coordinates.lat, permit.coordinates.lng]}
              icon={permitIcon}
            >
              <Popup>
                <div style={{ minWidth: 200, padding: 4 }}>
                  <h4 style={{ margin: "0 0 6px", fontWeight: 700, fontSize: 14, color: "#1f2937" }}>
                    {permit.id}
                  </h4>
                  <p style={{ margin: "3px 0", fontSize: 12 }}>
                    <strong>Type :</strong> {permit.type}
                  </p>
                  <p style={{ margin: "3px 0", fontSize: 12 }}>
                    <strong>Région :</strong> {permit.region}
                  </p>
                  <p style={{ margin: "3px 0", fontSize: 12 }}>
                    <strong>Zone :</strong> {permit.area} km²
                  </p>
                  <p style={{ margin: "3px 0", fontSize: 12 }}>
                    <strong>Statut :</strong> {permit.status}
                  </p>
                </div>
              </Popup>
            </Marker>

            {permit.geometry && permit.geometry.geometry.type === "Polygon" && (
              <GeoJSON
                data={permit.geometry}
                style={() => polygonStyle}
              />
            )}
          </>
        )}
      </MapContainer>
    </div>
  );
}
