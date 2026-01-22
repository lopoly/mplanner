/**
 * Vehicle state management store
 */

import { create } from 'zustand';
import {
  Vehicle,
  VehicleType,
  ConnectionStatus,
  VehicleTelemetry,
  ConnectionConfig,
  GPSFixType,
  MAVState,
} from '@shared/types';

interface VehicleState {
  // Connected vehicles
  vehicles: Map<string, Vehicle>;
  // Current telemetry for each vehicle
  telemetry: Map<string, VehicleTelemetry>;
  // Currently selected vehicle
  selectedVehicleId: string | null;
  // Connection dialog state
  isConnecting: boolean;
  connectionError: string | null;

  // Actions
  addVehicle: (vehicle: Vehicle) => void;
  removeVehicle: (vehicleId: string) => void;
  updateVehicle: (vehicleId: string, updates: Partial<Vehicle>) => void;
  selectVehicle: (vehicleId: string | null) => void;
  updateTelemetry: (vehicleId: string, telemetry: VehicleTelemetry) => void;
  setConnecting: (isConnecting: boolean) => void;
  setConnectionError: (error: string | null) => void;
  getSelectedVehicle: () => Vehicle | null;
  getSelectedTelemetry: () => VehicleTelemetry | null;
}

const initialTelemetry: VehicleTelemetry = {
  timestamp: 0,
  position: { lat: 0, lon: 0, altMSL: 0, altAGL: 0 },
  attitude: { roll: 0, pitch: 0, yaw: 0 },
  velocity: { groundspeed: 0, airspeed: 0, climbRate: 0 },
  battery: { voltage: 0, current: 0, remaining: 0 },
  gps: { fixType: GPSFixType.NO_GPS, satellites: 0, hdop: 99 },
  flightMode: 'UNKNOWN',
  armed: false,
  systemStatus: MAVState.UNINIT,
};

export const useVehicleStore = create<VehicleState>((set, get) => ({
  vehicles: new Map(),
  telemetry: new Map(),
  selectedVehicleId: null,
  isConnecting: false,
  connectionError: null,

  addVehicle: (vehicle) =>
    set((state) => {
      const vehicles = new Map(state.vehicles);
      vehicles.set(vehicle.id, vehicle);

      // Initialize telemetry for new vehicle
      const telemetry = new Map(state.telemetry);
      telemetry.set(vehicle.id, { ...initialTelemetry, timestamp: Date.now() });

      // Auto-select if it's the first vehicle
      const selectedVehicleId = state.selectedVehicleId || vehicle.id;

      return { vehicles, telemetry, selectedVehicleId };
    }),

  removeVehicle: (vehicleId) =>
    set((state) => {
      const vehicles = new Map(state.vehicles);
      vehicles.delete(vehicleId);

      const telemetry = new Map(state.telemetry);
      telemetry.delete(vehicleId);

      // Deselect if this was the selected vehicle
      const selectedVehicleId =
        state.selectedVehicleId === vehicleId
          ? vehicles.size > 0
            ? vehicles.keys().next().value
            : null
          : state.selectedVehicleId;

      return { vehicles, telemetry, selectedVehicleId };
    }),

  updateVehicle: (vehicleId, updates) =>
    set((state) => {
      const vehicles = new Map(state.vehicles);
      const vehicle = vehicles.get(vehicleId);
      if (vehicle) {
        vehicles.set(vehicleId, { ...vehicle, ...updates });
      }
      return { vehicles };
    }),

  selectVehicle: (vehicleId) => set({ selectedVehicleId: vehicleId }),

  updateTelemetry: (vehicleId, telemetry) =>
    set((state) => {
      const newTelemetry = new Map(state.telemetry);
      newTelemetry.set(vehicleId, telemetry);
      return { telemetry: newTelemetry };
    }),

  setConnecting: (isConnecting) => set({ isConnecting }),

  setConnectionError: (connectionError) => set({ connectionError }),

  getSelectedVehicle: () => {
    const state = get();
    if (!state.selectedVehicleId) return null;
    return state.vehicles.get(state.selectedVehicleId) || null;
  },

  getSelectedTelemetry: () => {
    const state = get();
    if (!state.selectedVehicleId) return null;
    return state.telemetry.get(state.selectedVehicleId) || null;
  },
}));
