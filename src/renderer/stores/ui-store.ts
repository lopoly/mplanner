/**
 * UI state management store
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MapViewport, AppSettings } from '@shared/types';
import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  DEFAULT_MAP_STYLE,
  TELEMETRY_UPDATE_RATE_MS,
  DEFAULT_FLIGHT_PATH_LENGTH,
} from '@shared/constants';

interface PanelVisibility {
  telemetry: boolean;
  mission: boolean;
  parameters: boolean;
  messages: boolean;
  video: boolean;
  fleet: boolean;
}

interface DialogState {
  connection: boolean;
  settings: boolean;
  missionLoad: boolean;
  missionSave: boolean;
  preflightChecklist: boolean;
  confirmation: {
    open: boolean;
    title: string;
    message: string;
    onConfirm: (() => void) | null;
  };
}

interface UIState {
  // Panel visibility
  panels: PanelVisibility;
  // Dialog states
  dialogs: DialogState;
  // Map viewport
  mapViewport: MapViewport;
  // Mission editing mode
  missionEditMode: 'select' | 'waypoint' | 'polygon' | 'rally';
  // Settings
  settings: AppSettings;
  // Status bar message
  statusMessage: string | null;
  // Loading states
  isLoading: boolean;
  loadingMessage: string | null;

  // Panel actions
  togglePanel: (panel: keyof PanelVisibility) => void;
  setPanelVisibility: (panel: keyof PanelVisibility, visible: boolean) => void;

  // Dialog actions
  openDialog: (dialog: keyof Omit<DialogState, 'confirmation'>) => void;
  closeDialog: (dialog: keyof Omit<DialogState, 'confirmation'>) => void;
  showConfirmation: (title: string, message: string, onConfirm: () => void) => void;
  hideConfirmation: () => void;

  // Map actions
  setMapViewport: (viewport: Partial<MapViewport>) => void;
  centerOnVehicle: (lat: number, lon: number) => void;

  // Edit mode actions
  setMissionEditMode: (mode: UIState['missionEditMode']) => void;

  // Settings actions
  updateSettings: (settings: Partial<AppSettings>) => void;

  // Status actions
  setStatusMessage: (message: string | null) => void;
  setLoading: (isLoading: boolean, message?: string | null) => void;
}

const defaultSettings: AppSettings = {
  theme: 'dark',
  units: 'metric',
  mapStyle: DEFAULT_MAP_STYLE,
  defaultConnectionUri: 'udp://127.0.0.1:14550',
  telemetryUpdateRate: TELEMETRY_UPDATE_RATE_MS,
  showFlightPath: true,
  flightPathLength: DEFAULT_FLIGHT_PATH_LENGTH,
  enableSounds: true,
  enableNotifications: true,
};

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      panels: {
        telemetry: true,
        mission: true,
        parameters: false,
        messages: true,
        video: false,
        fleet: false,
      },

      dialogs: {
        connection: false,
        settings: false,
        missionLoad: false,
        missionSave: false,
        preflightChecklist: false,
        confirmation: {
          open: false,
          title: '',
          message: '',
          onConfirm: null,
        },
      },

      mapViewport: {
        center: DEFAULT_MAP_CENTER,
        zoom: DEFAULT_MAP_ZOOM,
        bearing: 0,
        pitch: 0,
      },

      missionEditMode: 'select',

      settings: defaultSettings,

      statusMessage: null,
      isLoading: false,
      loadingMessage: null,

      togglePanel: (panel) =>
        set((state) => ({
          panels: {
            ...state.panels,
            [panel]: !state.panels[panel],
          },
        })),

      setPanelVisibility: (panel, visible) =>
        set((state) => ({
          panels: {
            ...state.panels,
            [panel]: visible,
          },
        })),

      openDialog: (dialog) =>
        set((state) => ({
          dialogs: {
            ...state.dialogs,
            [dialog]: true,
          },
        })),

      closeDialog: (dialog) =>
        set((state) => ({
          dialogs: {
            ...state.dialogs,
            [dialog]: false,
          },
        })),

      showConfirmation: (title, message, onConfirm) =>
        set((state) => ({
          dialogs: {
            ...state.dialogs,
            confirmation: {
              open: true,
              title,
              message,
              onConfirm,
            },
          },
        })),

      hideConfirmation: () =>
        set((state) => ({
          dialogs: {
            ...state.dialogs,
            confirmation: {
              open: false,
              title: '',
              message: '',
              onConfirm: null,
            },
          },
        })),

      setMapViewport: (viewport) =>
        set((state) => ({
          mapViewport: {
            ...state.mapViewport,
            ...viewport,
          },
        })),

      centerOnVehicle: (lat, lon) =>
        set((state) => ({
          mapViewport: {
            ...state.mapViewport,
            center: [lon, lat],
          },
        })),

      setMissionEditMode: (missionEditMode) => set({ missionEditMode }),

      updateSettings: (settings) =>
        set((state) => ({
          settings: {
            ...state.settings,
            ...settings,
          },
        })),

      setStatusMessage: (statusMessage) => set({ statusMessage }),

      setLoading: (isLoading, loadingMessage = null) => set({ isLoading, loadingMessage }),
    }),
    {
      name: 'agc-ui-state',
      partialize: (state) => ({
        panels: state.panels,
        mapViewport: state.mapViewport,
        settings: state.settings,
      }),
    }
  )
);
