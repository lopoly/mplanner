/**
 * Main toolbar component
 */

import {
  Wifi,
  WifiOff,
  Upload,
  Download,
  Play,
  Square,
  Home,
  Plane,
  Settings,
  MapPin,
  Layers,
  MessageSquare,
  Activity,
  List,
} from 'lucide-react';
import { useVehicleStore } from '../../stores/vehicle-store';
import { useMissionStore } from '../../stores/mission-store';
import { useUIStore } from '../../stores/ui-store';
import { ConnectionStatus } from '@shared/types';
import { Button } from './Button';
import { cn } from '../../lib/utils';

export function Toolbar() {
  const { vehicles, selectedVehicleId, getSelectedVehicle, getSelectedTelemetry } =
    useVehicleStore();
  const { currentMission, isDirty } = useMissionStore();
  const {
    panels,
    togglePanel,
    openDialog,
    missionEditMode,
    setMissionEditMode,
  } = useUIStore();

  const selectedVehicle = getSelectedVehicle();
  const telemetry = getSelectedTelemetry();
  const isConnected = selectedVehicle?.status === ConnectionStatus.CONNECTED;

  return (
    <div className="h-12 bg-surface-elevated border-b border-surface-overlay flex items-center justify-between px-4 flex-shrink-0">
      {/* Left section - Connection & Vehicle */}
      <div className="flex items-center gap-4">
        {/* Connection button */}
        <Button
          variant={isConnected ? 'success' : 'secondary'}
          size="sm"
          onClick={() => openDialog('connection')}
        >
          {isConnected ? (
            <>
              <Wifi className="w-4 h-4 mr-2" />
              Connected
            </>
          ) : (
            <>
              <WifiOff className="w-4 h-4 mr-2" />
              Connect
            </>
          )}
        </Button>

        {/* Vehicle info */}
        {selectedVehicle && (
          <div className="flex items-center gap-3 px-3 py-1 bg-surface rounded-lg">
            <Plane className="w-4 h-4 text-primary-400" />
            <span className="text-sm font-medium">{selectedVehicle.name}</span>
            {telemetry && (
              <>
                <span className="text-xs text-gray-500">|</span>
                <span
                  className={cn(
                    'text-sm font-medium',
                    telemetry.armed ? 'text-success' : 'text-gray-400'
                  )}
                >
                  {telemetry.armed ? 'ARMED' : 'DISARMED'}
                </span>
                <span className="text-sm text-gray-300">{telemetry.flightMode}</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Center section - Mission tools */}
      <div className="flex items-center gap-2">
        {/* Edit mode tools */}
        <div className="flex items-center bg-surface rounded-lg p-1">
          <button
            onClick={() => setMissionEditMode('select')}
            className={cn(
              'p-2 rounded transition-colors',
              missionEditMode === 'select'
                ? 'bg-primary-600 text-white'
                : 'text-gray-400 hover:bg-surface-overlay'
            )}
            title="Select mode"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 15l-2 5L9 9l11 4-5 2z"
              />
            </svg>
          </button>
          <button
            onClick={() => setMissionEditMode('waypoint')}
            className={cn(
              'p-2 rounded transition-colors',
              missionEditMode === 'waypoint'
                ? 'bg-primary-600 text-white'
                : 'text-gray-400 hover:bg-surface-overlay'
            )}
            title="Add waypoint"
          >
            <MapPin className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMissionEditMode('polygon')}
            className={cn(
              'p-2 rounded transition-colors',
              missionEditMode === 'polygon'
                ? 'bg-primary-600 text-white'
                : 'text-gray-400 hover:bg-surface-overlay'
            )}
            title="Draw polygon"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4l8 4v8l-8 4-8-4V8l8-4z"
              />
            </svg>
          </button>
          <button
            onClick={() => setMissionEditMode('rally')}
            className={cn(
              'p-2 rounded transition-colors',
              missionEditMode === 'rally'
                ? 'bg-primary-600 text-white'
                : 'text-gray-400 hover:bg-surface-overlay'
            )}
            title="Add rally point"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>

        {/* Mission actions */}
        <div className="h-6 w-px bg-surface-overlay" />

        <Button
          variant="ghost"
          size="sm"
          disabled={!isConnected || !currentMission}
          title="Upload mission to vehicle"
        >
          <Upload className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!isConnected}
          title="Download mission from vehicle"
        >
          <Download className="w-4 h-4" />
        </Button>

        {/* Mission name */}
        {currentMission && (
          <div className="flex items-center gap-2 px-3 py-1 bg-surface rounded-lg">
            <span className="text-sm text-gray-300">{currentMission.name}</span>
            {isDirty && <span className="w-2 h-2 bg-warning rounded-full" title="Unsaved changes" />}
          </div>
        )}
      </div>

      {/* Right section - Panel toggles */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => togglePanel('telemetry')}
          className={cn(
            'p-2 rounded-lg transition-colors',
            panels.telemetry ? 'bg-primary-600 text-white' : 'text-gray-400 hover:bg-surface-overlay'
          )}
          title="Toggle telemetry panel"
        >
          <Activity className="w-4 h-4" />
        </button>
        <button
          onClick={() => togglePanel('mission')}
          className={cn(
            'p-2 rounded-lg transition-colors',
            panels.mission ? 'bg-primary-600 text-white' : 'text-gray-400 hover:bg-surface-overlay'
          )}
          title="Toggle mission panel"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          onClick={() => togglePanel('messages')}
          className={cn(
            'p-2 rounded-lg transition-colors',
            panels.messages ? 'bg-primary-600 text-white' : 'text-gray-400 hover:bg-surface-overlay'
          )}
          title="Toggle messages panel"
        >
          <MessageSquare className="w-4 h-4" />
        </button>

        <div className="h-6 w-px bg-surface-overlay" />

        <Button variant="ghost" size="sm" onClick={() => openDialog('settings')}>
          <Settings className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
