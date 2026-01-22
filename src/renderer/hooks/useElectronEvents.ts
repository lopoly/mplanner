/**
 * Hook for subscribing to Electron IPC events
 */

import { useEffect } from 'react';
import { useVehicleStore } from '../stores/vehicle-store';
import { useMissionStore } from '../stores/mission-store';
import type { VehicleTelemetry } from '@shared/types';

export function useElectronEvents() {
  const { updateTelemetry, removeVehicle, updateVehicle } = useVehicleStore();
  const { setActiveWaypoint, setUploadProgress } = useMissionStore();

  useEffect(() => {
    // Check if electron API is available
    if (!window.electronAPI) {
      console.warn('Electron API not available');
      return;
    }

    // Subscribe to telemetry updates
    const unsubTelemetry = window.electronAPI.telemetry.onUpdate(
      (_event: unknown, data: { vehicleId: string; telemetry: VehicleTelemetry }) => {
        updateTelemetry(data.vehicleId, data.telemetry);
      }
    );

    // Subscribe to vehicle disconnection
    const unsubDisconnected = window.electronAPI.vehicle.onDisconnected(
      (_event: unknown, data: { vehicleId: string }) => {
        removeVehicle(data.vehicleId);
      }
    );

    // Subscribe to mission progress
    const unsubMissionProgress = window.electronAPI.mission.onUploadProgress(
      (_event: unknown, data: { vehicleId: string; current: number; total: number }) => {
        setUploadProgress({ current: data.current, total: data.total });
      }
    );

    // Subscribe to mission complete
    const unsubMissionComplete = window.electronAPI.mission.onUploadComplete(
      (_event: unknown, _data: { vehicleId: string }) => {
        setUploadProgress(null);
      }
    );

    // Subscribe to current mission item changes
    const unsubMissionCurrent = window.electronAPI.mission.onCurrentChanged(
      (_event: unknown, data: { vehicleId: string; seq: number }) => {
        setActiveWaypoint(data.seq);
      }
    );

    // Subscribe to waypoint reached
    const unsubItemReached = window.electronAPI.mission.onItemReached(
      (_event: unknown, data: { vehicleId: string; seq: number }) => {
        setActiveWaypoint(data.seq + 1);
      }
    );

    // Cleanup subscriptions
    return () => {
      unsubTelemetry();
      unsubDisconnected();
      unsubMissionProgress();
      unsubMissionComplete();
      unsubMissionCurrent();
      unsubItemReached();
    };
  }, [updateTelemetry, removeVehicle, updateVehicle, setActiveWaypoint, setUploadProgress]);
}
