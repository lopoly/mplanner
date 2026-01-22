/**
 * Mission planning panel
 */

import { useState } from 'react';
import {
  Plus,
  Trash2,
  Upload,
  Download,
  Save,
  FolderOpen,
  ChevronDown,
  ChevronRight,
  MapPin,
  Navigation,
  Home,
  Circle,
  Square,
  RotateCw,
  Camera,
  Flag,
} from 'lucide-react';
import { useMissionStore } from '../../stores/mission-store';
import { useVehicleStore } from '../../stores/vehicle-store';
import { useUIStore } from '../../stores/ui-store';
import { Button } from '../common/Button';
import { MAVCmd, MissionItem, ConnectionStatus } from '@shared/types';
import { formatAltitude, cn } from '../../lib/utils';

export function MissionPanel() {
  const {
    currentMission,
    selectedWaypointIndex,
    activeWaypointIndex,
    isDirty,
    uploadProgress,
    createNewMission,
    selectWaypoint,
    removeWaypoint,
  } = useMissionStore();

  const { getSelectedVehicle } = useVehicleStore();
  const { settings, openDialog } = useUIStore();
  const vehicle = getSelectedVehicle();
  const isConnected = vehicle?.status === ConnectionStatus.CONNECTED;

  const [expandedSections, setExpandedSections] = useState({
    waypoints: true,
    rally: false,
    geofence: false,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const getWaypointIcon = (command: MAVCmd) => {
    switch (command) {
      case MAVCmd.NAV_TAKEOFF:
        return <Navigation className="w-4 h-4 rotate-45" />;
      case MAVCmd.NAV_LAND:
        return <Navigation className="w-4 h-4 rotate-[225deg]" />;
      case MAVCmd.NAV_RETURN_TO_LAUNCH:
        return <Home className="w-4 h-4" />;
      case MAVCmd.NAV_LOITER_UNLIM:
      case MAVCmd.NAV_LOITER_TIME:
      case MAVCmd.NAV_LOITER_TURNS:
        return <Circle className="w-4 h-4" />;
      case MAVCmd.DO_SET_ROI:
        return <Camera className="w-4 h-4" />;
      default:
        return <MapPin className="w-4 h-4" />;
    }
  };

  const getWaypointLabel = (item: MissionItem) => {
    switch (item.command) {
      case MAVCmd.NAV_TAKEOFF:
        return 'Takeoff';
      case MAVCmd.NAV_LAND:
        return 'Land';
      case MAVCmd.NAV_RETURN_TO_LAUNCH:
        return 'RTL';
      case MAVCmd.NAV_LOITER_UNLIM:
        return 'Loiter';
      case MAVCmd.NAV_LOITER_TIME:
        return `Loiter ${item.param1}s`;
      case MAVCmd.NAV_LOITER_TURNS:
        return `Loiter ${item.param1} turns`;
      default:
        return `WP ${item.seq + 1}`;
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-title">Mission</span>
        {isDirty && <span className="w-2 h-2 bg-warning rounded-full" title="Unsaved changes" />}
      </div>

      {/* Mission toolbar */}
      <div className="px-4 py-2 border-b border-surface-overlay flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => createNewMission()} title="New mission">
          <Plus className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => openDialog('missionLoad')} title="Open mission">
          <FolderOpen className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!currentMission}
          title="Save mission"
        >
          <Save className="w-4 h-4" />
        </Button>

        <div className="h-4 w-px bg-surface-overlay" />

        <Button
          variant="ghost"
          size="sm"
          disabled={!isConnected || !currentMission}
          title="Upload to vehicle"
        >
          <Upload className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!isConnected}
          title="Download from vehicle"
        >
          <Download className="w-4 h-4" />
        </Button>
      </div>

      {/* Upload progress */}
      {uploadProgress && (
        <div className="px-4 py-2 bg-primary-900/30 border-b border-surface-overlay">
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-primary-400">Uploading mission...</span>
            <span className="text-gray-400">
              {uploadProgress.current}/{uploadProgress.total}
            </span>
          </div>
          <div className="h-1 bg-surface rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-500 transition-all"
              style={{ width: `${(uploadProgress.current / uploadProgress.total) * 100}%` }}
            />
          </div>
        </div>
      )}

      <div className="panel-content">
        {!currentMission ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <MapPin className="w-12 h-12 text-gray-600 mb-4" />
            <p className="text-gray-400 mb-4">No mission loaded</p>
            <Button variant="primary" size="sm" onClick={() => createNewMission()}>
              Create New Mission
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Mission name */}
            <div>
              <input
                type="text"
                value={currentMission.name}
                onChange={() => {}} // TODO: Implement
                className="input font-medium"
                placeholder="Mission name"
              />
            </div>

            {/* Waypoints section */}
            <div>
              <button
                onClick={() => toggleSection('waypoints')}
                className="flex items-center justify-between w-full py-2 text-left"
              >
                <div className="flex items-center gap-2">
                  {expandedSections.waypoints ? (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  )}
                  <span className="text-sm font-medium text-gray-200">Waypoints</span>
                </div>
                <span className="text-xs text-gray-500">{currentMission.items.length} items</span>
              </button>

              {expandedSections.waypoints && (
                <div className="space-y-1 mt-2">
                  {currentMission.items.length === 0 ? (
                    <p className="text-sm text-gray-500 py-2">
                      Click on the map to add waypoints
                    </p>
                  ) : (
                    currentMission.items.map((item, index) => (
                      <div
                        key={index}
                        onClick={() => selectWaypoint(index)}
                        className={cn(
                          'mission-item',
                          selectedWaypointIndex === index && 'mission-item-selected',
                          activeWaypointIndex === index && 'bg-success/20'
                        )}
                      >
                        <div
                          className={cn(
                            'waypoint-marker',
                            activeWaypointIndex === index
                              ? 'waypoint-marker-current'
                              : 'waypoint-marker-default'
                          )}
                        >
                          {item.seq + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            {getWaypointIcon(item.command)}
                            <span className="text-sm font-medium truncate">
                              {getWaypointLabel(item)}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatAltitude(item.altitude, settings.units)}
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeWaypoint(index);
                          }}
                          className="p-1 hover:bg-danger/20 rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-gray-400 hover:text-danger" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Rally points section */}
            <div>
              <button
                onClick={() => toggleSection('rally')}
                className="flex items-center justify-between w-full py-2 text-left"
              >
                <div className="flex items-center gap-2">
                  {expandedSections.rally ? (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  )}
                  <span className="text-sm font-medium text-gray-200">Rally Points</span>
                </div>
                <span className="text-xs text-gray-500">
                  {currentMission.rallyPoints.length} points
                </span>
              </button>

              {expandedSections.rally && (
                <div className="space-y-1 mt-2">
                  {currentMission.rallyPoints.length === 0 ? (
                    <p className="text-sm text-gray-500 py-2">
                      No rally points defined
                    </p>
                  ) : (
                    currentMission.rallyPoints.map((point, index) => (
                      <div key={point.id} className="mission-item">
                        <Flag className="w-4 h-4 text-warning" />
                        <div className="flex-1">
                          <span className="text-sm">{point.name || `Rally ${index + 1}`}</span>
                          <div className="text-xs text-gray-500">
                            {formatAltitude(point.altitude || 0, settings.units)}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Geofence section */}
            <div>
              <button
                onClick={() => toggleSection('geofence')}
                className="flex items-center justify-between w-full py-2 text-left"
              >
                <div className="flex items-center gap-2">
                  {expandedSections.geofence ? (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  )}
                  <span className="text-sm font-medium text-gray-200">Geofence</span>
                </div>
                <span
                  className={cn(
                    'text-xs',
                    currentMission.geofence?.enabled ? 'text-success' : 'text-gray-500'
                  )}
                >
                  {currentMission.geofence?.enabled ? 'Enabled' : 'Disabled'}
                </span>
              </button>

              {expandedSections.geofence && (
                <div className="mt-2">
                  {!currentMission.geofence ? (
                    <p className="text-sm text-gray-500 py-2">No geofence defined</p>
                  ) : (
                    <div className="space-y-2">
                      <div className="text-sm text-gray-300">
                        {currentMission.geofence.vertices.length} vertices
                      </div>
                      {currentMission.geofence.maxAltitude && (
                        <div className="text-sm text-gray-400">
                          Max altitude: {formatAltitude(currentMission.geofence.maxAltitude, settings.units)}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
