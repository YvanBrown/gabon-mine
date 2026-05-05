import { useEffect, useMemo, useRef } from 'react';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Marker,
  Popup,
  Tooltip,
  LayersControl,
  GeoJSON,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { mockDeposits, mockInfrastructure } from '@/lib/mockData';
import type { Deposit, Infrastructure } from '@/types/mining';

/* ?? Fix default icon paths broken by bundlers ???????????????????? */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

/* ?? Colours ??????????????????????????????????????????????????????? */
const substanceColor = (s: string) => {
  const n = s.toLowerCase();
  if (n.includes('or') || n.includes('gold')) return '#FFD700';
  if (n.includes('mangan')) return '#8B4513';
  if (n.includes('fer') || n.includes('iron')) return '#B22222';
  if (n.includes('uran')) return '#32CD32';
  if (n.includes('diam')) return '#E6E6FA';
  if (n.includes('sable') || n.includes('sand')) return '#C2B280';
  if (n.includes('niob')) return '#6A5ACD';
  return '#666';
};

const infraColor: Record<string, string> = {
  road: '#696969',
  railway: '#2F4F4F',
  pipeline: '#4169E1',
  port: '#008080',
};

const statusLabel = (s: string) =>
  s === 'active' ? 'Actif' : s === 'exploration' ? 'Exploration' : 'Fermé';

const infraStatusLabel = (s: string) =>
  s === 'operational' ? 'Opérationnel' : s === 'under_construction' ? 'En construction' : 'Planifié';

/* ?? GeoJSON: Gabon boundary (simplified) ????????????????????????? */
const gabonBoundary: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Gabon' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [8.8, -3.9], [8.8, 2.3], [14.5, 2.3], [14.5, -3.9], [8.8, -3.9],
          ],
        ],
      },
    },
  ],
};

/* ?? GeoJSON: Mining zones ???????????????????????????????????????? */
const miningZones: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Zone aurifère Mitzic', substance: 'Or', color: '#FFD700' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [11.3, 0.6], [11.8, 0.6], [11.8, 1.0], [11.3, 1.0], [11.3, 0.6],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Bassin manganèse Moanda', substance: 'Manganèse', color: '#8B4513' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [12.9, -1.8], [13.5, -1.8], [13.5, -1.2], [12.9, -1.2], [12.9, -1.8],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Zone ferrifère Belinga', substance: 'Fer', color: '#B22222' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [13.1, 0.8], [13.7, 0.8], [13.7, 1.3], [13.1, 1.3], [13.1, 0.8],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Zone diamantifère Nyanga', substance: 'Diamant', color: '#E6E6FA' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [10.7, -3.1], [11.3, -3.1], [11.3, -2.6], [10.7, -2.6], [10.7, -3.1],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Zone uranifère Mounana', substance: 'Uranium', color: '#32CD32' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [12.9, -1.6], [13.4, -1.6], [13.4, -1.2], [12.9, -1.2], [12.9, -1.6],
        ]],
      },
    },
  ],
};

/* ?? GeoJSON: Railway line (Transgabonais) ???????????????????????? */
const railwayLine: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Transgabonais', type: 'railway', length: '649 km' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [9.5, 0.3], [9.8, 0.1], [10.2, -0.2], [10.8, -0.4],
          [11.5, -0.8], [12.2, -1.0], [12.8, -1.3], [13.2, -1.5],
        ],
      },
    },
  ],
};

/* ?? GeoJSON: Road network ???????????????????????????????????????? */
const roadNetwork: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Route nationale N1', type: 'road' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [9.45, 0.39], [9.8, 0.2], [10.3, 0.0], [10.8, 0.3], [11.5, 0.8],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Route nationale N3', type: 'road' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [9.45, 0.39], [9.5, 0.7], [9.8, 1.2], [10.0, 1.6], [10.4, 2.0],
        ],
      },
    },
  ],
};

/* ?? Resize helper ???????????????????????????????????????????????? */
function ResizeHandler() {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 200);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
}

/* ?? Fly to selected deposit ?????????????????????????????????????? */
function FlyToSelected({ coords }: { coords: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (coords) {
      map.flyTo(coords, 10, { duration: 1 });
    }
  }, [map, coords]);
  return null;
}

/* ?? Props ????????????????????????????????????????????????????????? */
interface LeafletMapProps {
  deposits?: Deposit[];
  infrastructure?: Infrastructure[];
  activeLayers?: string[];
  selectedDepositId?: string | null;
}

export function LeafletMap({
  deposits = mockDeposits,
  infrastructure = mockInfrastructure,
  activeLayers = ['deposits', 'infrastructure', 'miningZones', 'railway', 'roads', 'boundary'],
  selectedDepositId = null,
}: LeafletMapProps) {
  const showDeposits = activeLayers.includes('deposits');
  const showInfra = activeLayers.includes('infrastructure');
  const showZones = activeLayers.includes('miningZones');
  const showRailway = activeLayers.includes('railway');
  const showRoads = activeLayers.includes('roads');
  const showBoundary = activeLayers.includes('boundary');

  const boundaryStyle = useMemo(
    () => ({
      color: '#f59e0b',
      weight: 2,
      fillOpacity: 0.03,
      dashArray: '8 4',
    }),
    []
  );

  return (
    <MapContainer
      center={[-0.5, 11.5]}
      zoom={6}
      className="h-full w-full rounded-xl z-0"
      scrollWheelZoom
      zoomControl={false}
    >
      <ResizeHandler />
      <FlyToSelected
        coords={
          selectedDepositId
            ? (deposits.find((d) => d.id === selectedDepositId)?.coordinates as [number, number]) ?? null
            : null
        }
      />

      <LayersControl position="topright">
        {/* ?? Base layers ?? */}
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

      {/* ?? Gabon boundary ?? */}
      {showBoundary && (
        <GeoJSON data={gabonBoundary} style={() => boundaryStyle} />
      )}

      {/* ?? Mining zones polygons ?? */}
      {showZones &&
        miningZones.features.map((feature, i) => (
          <GeoJSON
            key={`zone-${i}`}
            data={{ type: 'FeatureCollection', features: [feature] }}
            style={() => ({
              color: (feature.properties as Record<string, string>)?.color || '#888',
              weight: 2,
              fillOpacity: 0.15,
            })}
          >
            <Popup>
              <div className="text-sm">
                <strong>{(feature.properties as Record<string, string>)?.name}</strong>
                <br />
                Substance : {(feature.properties as Record<string, string>)?.substance}
              </div>
            </Popup>
          </GeoJSON>
        ))}

      {/* ?? Railway ?? */}
      {showRailway && (
        <GeoJSON
          data={railwayLine}
          style={() => ({ color: '#2F4F4F', weight: 3, dashArray: '10 5' })}
        >
          <Popup>
            <div className="text-sm">
              <strong>Transgabonais</strong>
              <br />
              Chemin de fer - 649 km
            </div>
          </Popup>
        </GeoJSON>
      )}

      {/* ?? Roads ?? */}
      {showRoads && (
        <GeoJSON
          data={roadNetwork}
          style={() => ({ color: '#696969', weight: 2, opacity: 0.7 })}
        />
      )}

      {/* ?? Deposit markers ?? */}
      {showDeposits &&
        deposits.map((d) => {
          const color = substanceColor(d.substance);
          const icon = L.divIcon({
            className: '',
            html: `<div style="width:22px;height:22px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.4);cursor:pointer;"></div>`,
            iconSize: [22, 22],
            iconAnchor: [11, 11],
            popupAnchor: [0, -14],
          });
          const isSelected = d.id === selectedDepositId;
          return (
            <Marker
              key={d.id}
              position={[d.coordinates[0], d.coordinates[1]]}
              icon={icon}
              ref={(ref) => {
                if (isSelected && ref) {
                  setTimeout(() => ref.openPopup(), 400);
                }
              }}
            >
              <Tooltip direction="top" offset={[0, -14]} opacity={0.9}>
                <span className="font-medium">{d.name}</span>
              </Tooltip>
              <Popup>
                <div style={{ minWidth: 240, padding: 4 }}>
                  <h3 style={{ margin: '0 0 6px', fontWeight: 700, fontSize: 15, color: '#1f2937' }}>{d.name}</h3>
                  <p style={{ margin: '3px 0', fontSize: 13 }}><strong>Substance :</strong> {d.substance}</p>
                  <p style={{ margin: '3px 0', fontSize: 13 }}>
                    <strong>Statut :</strong>{' '}
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: 4,
                      fontSize: 11,
                      fontWeight: 600,
                      ...(d.status === 'active'
                        ? { backgroundColor: '#dcfce7', color: '#166534' }
                        : d.status === 'exploration'
                          ? { backgroundColor: '#fef3c7', color: '#92400e' }
                          : { backgroundColor: '#fee2e2', color: '#991b1b' }),
                    }}>
                      {statusLabel(d.status)}
                    </span>
                  </p>
                  <p style={{ margin: '3px 0', fontSize: 13 }}><strong>Réserves :</strong> {d.reserves}</p>
                  <p style={{ margin: '3px 0', fontSize: 13 }}><strong>Compagnie :</strong> {d.company}</p>
                  <p style={{ margin: '3px 0', fontSize: 13 }}><strong>Province :</strong> {d.province}</p>
                  <p style={{ margin: '6px 0 0', fontSize: 12, color: '#6b7280' }}>{d.description}</p>
                </div>
              </Popup>
            </Marker>
          );
        })}

      {/* ?? Infrastructure markers ?? */}
      {showInfra &&
        infrastructure.map((inf) => {
          const color = infraColor[inf.type] || '#696969';
          const icon = L.divIcon({
            className: '',
            html: `<div style="width:18px;height:18px;border-radius:4px;background:${color};border:2px solid #fff;box-shadow:0 2px 5px rgba(0,0,0,0.35);cursor:pointer;"></div>`,
            iconSize: [18, 18],
            iconAnchor: [9, 9],
            popupAnchor: [0, -12],
          });
          return (
            <Marker
              key={inf.id}
              position={[inf.coordinates[0], inf.coordinates[1]]}
              icon={icon}
            >
              <Tooltip direction="top" offset={[0, -12]} opacity={0.9}>
                <span className="font-medium">{inf.name}</span>
              </Tooltip>
              <Popup>
                <div style={{ minWidth: 220, padding: 4 }}>
                  <h3 style={{ margin: '0 0 6px', fontWeight: 700, fontSize: 15, color: '#1f2937' }}>{inf.name}</h3>
                  <p style={{ margin: '3px 0', fontSize: 13 }}><strong>Type :</strong> {inf.type}</p>
                  {inf.length_km && <p style={{ margin: '3px 0', fontSize: 13 }}><strong>Longueur :</strong> {inf.length_km} km</p>}
                  {inf.capacity && <p style={{ margin: '3px 0', fontSize: 13 }}><strong>Capacité :</strong> {inf.capacity}</p>}
                  <p style={{ margin: '3px 0', fontSize: 13 }}>
                    <strong>Statut :</strong>{' '}
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: 4,
                      fontSize: 11,
                      fontWeight: 600,
                      ...(inf.status === 'operational'
                        ? { backgroundColor: '#dcfce7', color: '#166534' }
                        : inf.status === 'under_construction'
                          ? { backgroundColor: '#fef3c7', color: '#92400e' }
                          : { backgroundColor: '#dbeafe', color: '#1d4ed8' }),
                    }}>
                      {infraStatusLabel(inf.status)}
                    </span>
                  </p>
                  <p style={{ margin: '6px 0 0', fontSize: 12, color: '#6b7280' }}>{inf.description}</p>
                </div>
              </Popup>
            </Marker>
          );
        })}
    </MapContainer>
  );
}
