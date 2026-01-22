/**
 * Mission state management store
 */

import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import {
  Mission,
  MissionItem,
  MissionStatus,
  RallyPoint,
  Geofence,
  MAVCmd,
  MAVFrame,
  GeoCoordinate,
} from '@shared/types';
import { DEFAULT_WAYPOINT_ALTITUDE } from '@shared/constants';

interface MissionState {
  // Current mission being edited
  currentMission: Mission | null;
  // List of saved missions
  savedMissions: Mission[];
  // Currently selected waypoint index
  selectedWaypointIndex: number | null;
  // Current waypoint being reached by vehicle
  activeWaypointIndex: number | null;
  // Upload progress
  uploadProgress: { current: number; total: number } | null;
  // Is mission dirty (has unsaved changes)
  isDirty: boolean;

  // Actions
  createNewMission: (name?: string) => void;
  loadMission: (mission: Mission) => void;
  saveMission: () => Mission | null;
  closeMission: () => void;
  setMissionName: (name: string) => void;
  setMissionDescription: (description: string) => void;

  // Waypoint actions
  addWaypoint: (coordinate: GeoCoordinate) => void;
  insertWaypoint: (index: number, coordinate: GeoCoordinate) => void;
  updateWaypoint: (index: number, updates: Partial<MissionItem>) => void;
  removeWaypoint: (index: number) => void;
  moveWaypoint: (fromIndex: number, toIndex: number) => void;
  selectWaypoint: (index: number | null) => void;
  setActiveWaypoint: (index: number | null) => void;

  // Rally point actions
  addRallyPoint: (coordinate: GeoCoordinate) => void;
  removeRallyPoint: (id: string) => void;
  updateRallyPoint: (id: string, updates: Partial<RallyPoint>) => void;

  // Geofence actions
  setGeofence: (geofence: Geofence | undefined) => void;

  // Upload state
  setUploadProgress: (progress: { current: number; total: number } | null) => void;

  // Saved missions
  setSavedMissions: (missions: Mission[]) => void;
}

function createDefaultMission(name: string = 'New Mission'): Mission {
  return {
    id: uuidv4(),
    name,
    items: [],
    rallyPoints: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    status: MissionStatus.DRAFT,
  };
}

function createWaypoint(coordinate: GeoCoordinate, seq: number): MissionItem {
  return {
    seq,
    command: MAVCmd.NAV_WAYPOINT,
    frame: MAVFrame.GLOBAL_RELATIVE_ALT,
    param1: 0, // Hold time
    param2: 0, // Acceptance radius
    param3: 0, // Pass through (0 = stop)
    param4: NaN, // Desired yaw (NaN = unchanged)
    latitude: coordinate.latitude,
    longitude: coordinate.longitude,
    altitude: coordinate.altitude ?? DEFAULT_WAYPOINT_ALTITUDE,
    autocontinue: true,
  };
}

export const useMissionStore = create<MissionState>((set, get) => ({
  currentMission: null,
  savedMissions: [],
  selectedWaypointIndex: null,
  activeWaypointIndex: null,
  uploadProgress: null,
  isDirty: false,

  createNewMission: (name) =>
    set({
      currentMission: createDefaultMission(name),
      selectedWaypointIndex: null,
      activeWaypointIndex: null,
      isDirty: false,
    }),

  loadMission: (mission) =>
    set({
      currentMission: mission,
      selectedWaypointIndex: null,
      activeWaypointIndex: null,
      isDirty: false,
    }),

  saveMission: () => {
    const state = get();
    if (!state.currentMission) return null;

    const mission = {
      ...state.currentMission,
      updatedAt: new Date(),
    };

    set({
      currentMission: mission,
      isDirty: false,
    });

    return mission;
  },

  closeMission: () =>
    set({
      currentMission: null,
      selectedWaypointIndex: null,
      activeWaypointIndex: null,
      isDirty: false,
    }),

  setMissionName: (name) =>
    set((state) => ({
      currentMission: state.currentMission ? { ...state.currentMission, name } : null,
      isDirty: true,
    })),

  setMissionDescription: (description) =>
    set((state) => ({
      currentMission: state.currentMission ? { ...state.currentMission, description } : null,
      isDirty: true,
    })),

  addWaypoint: (coordinate) =>
    set((state) => {
      if (!state.currentMission) return state;

      const seq = state.currentMission.items.length;
      const newWaypoint = createWaypoint(coordinate, seq);

      return {
        currentMission: {
          ...state.currentMission,
          items: [...state.currentMission.items, newWaypoint],
        },
        selectedWaypointIndex: seq,
        isDirty: true,
      };
    }),

  insertWaypoint: (index, coordinate) =>
    set((state) => {
      if (!state.currentMission) return state;

      const newWaypoint = createWaypoint(coordinate, index);
      const items = [...state.currentMission.items];

      // Insert at position
      items.splice(index, 0, newWaypoint);

      // Update sequence numbers
      items.forEach((item, i) => {
        item.seq = i;
      });

      return {
        currentMission: {
          ...state.currentMission,
          items,
        },
        selectedWaypointIndex: index,
        isDirty: true,
      };
    }),

  updateWaypoint: (index, updates) =>
    set((state) => {
      if (!state.currentMission) return state;

      const items = state.currentMission.items.map((item, i) =>
        i === index ? { ...item, ...updates } : item
      );

      return {
        currentMission: {
          ...state.currentMission,
          items,
        },
        isDirty: true,
      };
    }),

  removeWaypoint: (index) =>
    set((state) => {
      if (!state.currentMission) return state;

      const items = state.currentMission.items.filter((_, i) => i !== index);

      // Update sequence numbers
      items.forEach((item, i) => {
        item.seq = i;
      });

      // Adjust selection
      let selectedWaypointIndex = state.selectedWaypointIndex;
      if (selectedWaypointIndex !== null) {
        if (selectedWaypointIndex === index) {
          selectedWaypointIndex = items.length > 0 ? Math.min(index, items.length - 1) : null;
        } else if (selectedWaypointIndex > index) {
          selectedWaypointIndex--;
        }
      }

      return {
        currentMission: {
          ...state.currentMission,
          items,
        },
        selectedWaypointIndex,
        isDirty: true,
      };
    }),

  moveWaypoint: (fromIndex, toIndex) =>
    set((state) => {
      if (!state.currentMission) return state;

      const items = [...state.currentMission.items];
      const [removed] = items.splice(fromIndex, 1);
      items.splice(toIndex, 0, removed);

      // Update sequence numbers
      items.forEach((item, i) => {
        item.seq = i;
      });

      return {
        currentMission: {
          ...state.currentMission,
          items,
        },
        selectedWaypointIndex: toIndex,
        isDirty: true,
      };
    }),

  selectWaypoint: (index) => set({ selectedWaypointIndex: index }),

  setActiveWaypoint: (index) => set({ activeWaypointIndex: index }),

  addRallyPoint: (coordinate) =>
    set((state) => {
      if (!state.currentMission) return state;

      const rallyPoint: RallyPoint = {
        id: uuidv4(),
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
        altitude: coordinate.altitude ?? 50,
        isLandingPoint: false,
      };

      return {
        currentMission: {
          ...state.currentMission,
          rallyPoints: [...state.currentMission.rallyPoints, rallyPoint],
        },
        isDirty: true,
      };
    }),

  removeRallyPoint: (id) =>
    set((state) => {
      if (!state.currentMission) return state;

      return {
        currentMission: {
          ...state.currentMission,
          rallyPoints: state.currentMission.rallyPoints.filter((rp) => rp.id !== id),
        },
        isDirty: true,
      };
    }),

  updateRallyPoint: (id, updates) =>
    set((state) => {
      if (!state.currentMission) return state;

      return {
        currentMission: {
          ...state.currentMission,
          rallyPoints: state.currentMission.rallyPoints.map((rp) =>
            rp.id === id ? { ...rp, ...updates } : rp
          ),
        },
        isDirty: true,
      };
    }),

  setGeofence: (geofence) =>
    set((state) => {
      if (!state.currentMission) return state;

      return {
        currentMission: {
          ...state.currentMission,
          geofence,
        },
        isDirty: true,
      };
    }),

  setUploadProgress: (uploadProgress) => set({ uploadProgress }),

  setSavedMissions: (savedMissions) => set({ savedMissions }),
}));
