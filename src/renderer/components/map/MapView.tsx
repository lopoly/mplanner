/**
 * Main map view component
 */

import { useRef, useCallback, useEffect } from 'react';
import Map, { Marker, Source, Layer, NavigationControl, ScaleControl } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MapPin, Navigation, Home, Flag, Plane } from 'lucide-react';
import { useVehicleStore } from '../../stores/vehicle-store';
import { useMissionStore } from '../../stores/mission-store';
import { useUIStore } from '../../stores/ui-store';
import { MAVCmd } from '@shared/types';
import { cn } from '../../lib/utils';

export function MapView() {
  const mapRef = useRef<maplibregl.Map | null>(null);

  const { getSelectedTelemetry, selectedVehicleId } = useVehicleStore();
  const {
    currentMission,
    selectedWaypointIndex,
    activeWaypointIndex,
    addWaypoint,
    selectWaypoint,
  } = useMissionStore();
  const { mapViewport, setMapViewport, missionEditMode, settings } = useUIStore();

  const telemetry = getSelectedTelemetry();

  // Handle map click for adding waypoints
  const handleMapClick = useCallback(
    (event: { lngLat: { lng: number; lat: number } }) => {
      if (missionEditMode === 'waypoint' && currentMission) {
        addWaypoint({
          latitude: event.lngLat.lat,
          longitude: event.lngLat.lng,
        });
      } else if (missionEditMode === 'rally' && currentMission) {
        // TODO: Add rally point
      }
    },
    [missionEditMode, currentMission, addWaypoint]
  );

  // Build mission path GeoJSON
  const missionPathGeoJSON = currentMission
    ? {
        type: 'FeatureCollection' as const,
        features: [
          {
            type: 'Feature' as const,
            properties: {},
            geometry: {
              type: 'LineString' as const,
              coordinates: currentMission.items.map((item) => [item.longitude, item.latitude]),
            },
          },
        ],
      }
    : null;

  // Build flight path GeoJSON from vehicle telemetry
  // TODO: Accumulate flight path points from telemetry updates

  return (
    <div className="w-full h-full relative">
      <Map
        ref={(ref) => {
          if (ref) {
            mapRef.current = ref.getMap();
          }
        }}
        mapStyle={settings.mapStyle}
        initialViewState={{
          longitude: mapViewport.center[0],
          latitude: mapViewport.center[1],
          zoom: mapViewport.zoom,
          bearing: mapViewport.bearing,
          pitch: mapViewport.pitch,
        }}
        onMove={(evt) => {
          setMapViewport({
            center: [evt.viewState.longitude, evt.viewState.latitude],
            zoom: evt.viewState.zoom,
            bearing: evt.viewState.bearing,
            pitch: evt.viewState.pitch,
          });
        }}
        onClick={handleMapClick}
        cursor={missionEditMode === 'waypoint' || missionEditMode === 'rally' ? 'crosshair' : 'grab'}
      >
        {/* Navigation controls */}
        <NavigationControl position="top-right" />
        <ScaleControl position="bottom-left" />

        {/* Mission path line */}
        {missionPathGeoJSON && currentMission && currentMission.items.length > 1 && (
          <Source id="mission-path" type="geojson" data={missionPathGeoJSON}>
            <Layer
              id="mission-path-line"
              type="line"
              paint={{
                'line-color': '#0ea5e9',
                'line-width': 3,
                'line-dasharray': [2, 2],
              }}
            />
          </Source>
        )}

        {/* Waypoint markers */}
        {currentMission?.items.map((item, index) => (
          <Marker
            key={`waypoint-${index}`}
            longitude={item.longitude}
            latitude={item.latitude}
            anchor="center"
            onClick={(e) => {
              e.originalEvent.stopPropagation();
              selectWaypoint(index);
            }}
          >
            <WaypointMarker
              number={index + 1}
              command={item.command}
              isSelected={selectedWaypointIndex === index}
              isActive={activeWaypointIndex === index}
            />
          </Marker>
        ))}

        {/* Rally point markers */}
        {currentMission?.rallyPoints.map((point, index) => (
          <Marker
            key={`rally-${point.id}`}
            longitude={point.longitude}
            latitude={point.latitude}
            anchor="center"
          >
            <div
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center',
                'bg-warning border-2 border-yellow-300 text-white',
                'shadow-lg cursor-pointer hover:scale-110 transition-transform'
              )}
              title={point.name || `Rally ${index + 1}`}
            >
              <Flag className="w-4 h-4" />
            </div>
          </Marker>
        ))}

        {/* Vehicle marker */}
        {telemetry && (
          <Marker
            longitude={telemetry.position.lon}
            latitude={telemetry.position.lat}
            anchor="center"
            rotation={telemetry.attitude.yaw}
          >
            <VehicleMarker armed={telemetry.armed} heading={telemetry.attitude.yaw} />
          </Marker>
        )}
      </Map>

      {/* Map overlay info */}
      <div className="absolute bottom-4 right-4 bg-surface-elevated/90 rounded-lg p-2 text-xs text-gray-400 backdrop-blur-sm">
        <div>Zoom: {mapViewport.zoom.toFixed(1)}</div>
        {telemetry && (
          <div>
            Vehicle: {telemetry.position.lat.toFixed(6)}, {telemetry.position.lon.toFixed(6)}
          </div>
        )}
      </div>

      {/* Edit mode indicator */}
      {missionEditMode !== 'select' && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-primary-600/90 text-white px-4 py-2 rounded-lg text-sm backdrop-blur-sm">
          {missionEditMode === 'waypoint' && 'Click to add waypoint'}
          {missionEditMode === 'polygon' && 'Click to draw polygon'}
          {missionEditMode === 'rally' && 'Click to add rally point'}
        </div>
      )}
    </div>
  );
}

interface WaypointMarkerProps {
  number: number;
  command: MAVCmd;
  isSelected: boolean;
  isActive: boolean;
}

function WaypointMarker({ number, command, isSelected, isActive }: WaypointMarkerProps) {
  const getIcon = () => {
    switch (command) {
      case MAVCmd.NAV_TAKEOFF:
        return <Navigation className="w-4 h-4 rotate-45" />;
      case MAVCmd.NAV_LAND:
        return <Navigation className="w-4 h-4 rotate-[225deg]" />;
      case MAVCmd.NAV_RETURN_TO_LAUNCH:
        return <Home className="w-4 h-4" />;
      default:
        return number;
    }
  };

  return (
    <div
      className={cn(
        'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold',
        'shadow-lg cursor-pointer transition-all',
        isActive
          ? 'bg-success border-2 border-green-300 text-white scale-125'
          : isSelected
            ? 'bg-primary-500 border-2 border-primary-300 text-white scale-110'
            : 'bg-primary-600 border-2 border-primary-400 text-white hover:scale-110'
      )}
    >
      {getIcon()}
    </div>
  );
}

interface VehicleMarkerProps {
  armed: boolean;
  heading: number;
}

function VehicleMarker({ armed, heading }: VehicleMarkerProps) {
  return (
    <div
      className={cn(
        'w-10 h-10 flex items-center justify-center',
        'transition-transform duration-100'
      )}
      style={{ transform: `rotate(${heading}deg)` }}
    >
      <svg
        viewBox="0 0 24 24"
        className={cn('w-10 h-10 drop-shadow-lg', armed ? 'text-success' : 'text-gray-400')}
        fill="currentColor"
      >
        {/* Drone/vehicle icon pointing up */}
        <path d="M12 2L4 12l8 4 8-4L12 2z" />
        <path d="M12 22v-6" stroke="currentColor" strokeWidth="2" fill="none" />
      </svg>
    </div>
  );
}
