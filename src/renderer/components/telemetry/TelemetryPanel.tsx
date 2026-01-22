/**
 * Telemetry display panel
 */

import {
  Battery,
  Compass,
  Gauge,
  Navigation,
  Satellite,
  Thermometer,
  ArrowUp,
  Plane,
} from 'lucide-react';
import { useVehicleStore } from '../../stores/vehicle-store';
import { useUIStore } from '../../stores/ui-store';
import {
  formatAltitude,
  formatSpeed,
  formatCoordinate,
  getBatteryColorClass,
  getGPSFixDescription,
  getGPSFixColorClass,
  cn,
} from '../../lib/utils';

export function TelemetryPanel() {
  const { getSelectedTelemetry, getSelectedVehicle } = useVehicleStore();
  const { settings } = useUIStore();

  const telemetry = getSelectedTelemetry();
  const vehicle = getSelectedVehicle();

  if (!telemetry || !vehicle) {
    return (
      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Telemetry</span>
        </div>
        <div className="panel-content flex items-center justify-center">
          <p className="text-gray-500">No vehicle connected</p>
        </div>
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-title">Telemetry</span>
        <span
          className={cn('text-xs font-medium', telemetry.armed ? 'text-success' : 'text-gray-500')}
        >
          {telemetry.armed ? 'ARMED' : 'DISARMED'}
        </span>
      </div>

      <div className="panel-content space-y-4">
        {/* Flight Mode */}
        <div className="instrument">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Plane className="w-5 h-5 text-primary-400" />
              <span className="telemetry-label">Flight Mode</span>
            </div>
            <span className="text-lg font-bold text-primary-400">{telemetry.flightMode}</span>
          </div>
        </div>

        {/* Position */}
        <div className="instrument">
          <div className="flex items-center gap-2 mb-3">
            <Navigation className="w-5 h-5 text-primary-400" />
            <span className="telemetry-label">Position</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-xs text-gray-500">LAT</span>
              <div className="text-sm font-mono text-gray-200">
                {formatCoordinate(telemetry.position.lat, 'lat')}
              </div>
            </div>
            <div>
              <span className="text-xs text-gray-500">LON</span>
              <div className="text-sm font-mono text-gray-200">
                {formatCoordinate(telemetry.position.lon, 'lon')}
              </div>
            </div>
          </div>
        </div>

        {/* Altitude */}
        <div className="instrument">
          <div className="flex items-center gap-2 mb-3">
            <ArrowUp className="w-5 h-5 text-primary-400" />
            <span className="telemetry-label">Altitude</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-xs text-gray-500">MSL</span>
              <div className="instrument-value">
                {formatAltitude(telemetry.position.altMSL, settings.units)}
              </div>
            </div>
            <div>
              <span className="text-xs text-gray-500">AGL</span>
              <div className="instrument-value">
                {formatAltitude(telemetry.position.altAGL, settings.units)}
              </div>
            </div>
          </div>
        </div>

        {/* Speed */}
        <div className="instrument">
          <div className="flex items-center gap-2 mb-3">
            <Gauge className="w-5 h-5 text-primary-400" />
            <span className="telemetry-label">Speed</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <span className="text-xs text-gray-500">GND</span>
              <div className="text-lg font-bold text-gray-200">
                {formatSpeed(telemetry.velocity.groundspeed, settings.units)}
              </div>
            </div>
            <div>
              <span className="text-xs text-gray-500">AIR</span>
              <div className="text-lg font-bold text-gray-200">
                {formatSpeed(telemetry.velocity.airspeed, settings.units)}
              </div>
            </div>
            <div>
              <span className="text-xs text-gray-500">CLIMB</span>
              <div className="text-lg font-bold text-gray-200">
                {telemetry.velocity.climbRate.toFixed(1)} m/s
              </div>
            </div>
          </div>
        </div>

        {/* Attitude */}
        <div className="instrument">
          <div className="flex items-center gap-2 mb-3">
            <Compass className="w-5 h-5 text-primary-400" />
            <span className="telemetry-label">Attitude</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <span className="text-xs text-gray-500">ROLL</span>
              <div className="text-lg font-bold text-gray-200">
                {telemetry.attitude.roll.toFixed(1)}°
              </div>
            </div>
            <div>
              <span className="text-xs text-gray-500">PITCH</span>
              <div className="text-lg font-bold text-gray-200">
                {telemetry.attitude.pitch.toFixed(1)}°
              </div>
            </div>
            <div>
              <span className="text-xs text-gray-500">YAW</span>
              <div className="text-lg font-bold text-gray-200">
                {telemetry.attitude.yaw.toFixed(0)}°
              </div>
            </div>
          </div>
        </div>

        {/* Battery */}
        <div className="instrument">
          <div className="flex items-center gap-2 mb-3">
            <Battery className={cn('w-5 h-5', getBatteryColorClass(telemetry.battery.remaining))} />
            <span className="telemetry-label">Battery</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <span className="text-xs text-gray-500">VOLTAGE</span>
              <div className="text-lg font-bold text-gray-200">
                {telemetry.battery.voltage.toFixed(1)}V
              </div>
            </div>
            <div>
              <span className="text-xs text-gray-500">CURRENT</span>
              <div className="text-lg font-bold text-gray-200">
                {telemetry.battery.current.toFixed(1)}A
              </div>
            </div>
            <div>
              <span className="text-xs text-gray-500">REMAINING</span>
              <div
                className={cn('text-lg font-bold', getBatteryColorClass(telemetry.battery.remaining))}
              >
                {telemetry.battery.remaining.toFixed(0)}%
              </div>
            </div>
          </div>
          {/* Battery bar */}
          <div className="mt-2 h-2 bg-surface rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full transition-all duration-300',
                telemetry.battery.remaining > 30
                  ? 'bg-success'
                  : telemetry.battery.remaining > 15
                    ? 'bg-warning'
                    : 'bg-danger'
              )}
              style={{ width: `${telemetry.battery.remaining}%` }}
            />
          </div>
        </div>

        {/* GPS */}
        <div className="instrument">
          <div className="flex items-center gap-2 mb-3">
            <Satellite className={cn('w-5 h-5', getGPSFixColorClass(telemetry.gps.fixType))} />
            <span className="telemetry-label">GPS</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <span className="text-xs text-gray-500">FIX</span>
              <div className={cn('text-sm font-bold', getGPSFixColorClass(telemetry.gps.fixType))}>
                {getGPSFixDescription(telemetry.gps.fixType)}
              </div>
            </div>
            <div>
              <span className="text-xs text-gray-500">SATS</span>
              <div className="text-lg font-bold text-gray-200">{telemetry.gps.satellites}</div>
            </div>
            <div>
              <span className="text-xs text-gray-500">HDOP</span>
              <div className="text-lg font-bold text-gray-200">
                {telemetry.gps.hdop.toFixed(1)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
