/**
 * Preload script for secure IPC communication
 * Exposes a limited API to the renderer process
 */

import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';
import {
  IPC_VEHICLE,
  IPC_COMMAND,
  IPC_MISSION,
  IPC_PARAMETER,
  IPC_TELEMETRY,
  IPC_MESSAGE,
  IPC_SETTINGS,
  IPC_WINDOW,
  IPC_DIALOG,
  IPC_DATABASE,
} from '@shared/ipc-channels';

// Type for event callbacks
type IpcCallback = (event: IpcRendererEvent, ...args: unknown[]) => void;

// API exposed to renderer
const electronAPI = {
  // Window controls
  window: {
    minimize: () => ipcRenderer.send(IPC_WINDOW.MINIMIZE),
    maximize: () => ipcRenderer.send(IPC_WINDOW.MAXIMIZE),
    close: () => ipcRenderer.send(IPC_WINDOW.CLOSE),
    toggleFullscreen: () => ipcRenderer.send(IPC_WINDOW.TOGGLE_FULLSCREEN),
    toggleDevTools: () => ipcRenderer.send(IPC_WINDOW.TOGGLE_DEV_TOOLS),
  },

  // Dialog operations
  dialog: {
    openFile: (options?: Electron.OpenDialogOptions) =>
      ipcRenderer.invoke(IPC_DIALOG.OPEN_FILE, options),
    saveFile: (options?: Electron.SaveDialogOptions) =>
      ipcRenderer.invoke(IPC_DIALOG.SAVE_FILE, options),
    selectDirectory: (options?: Electron.OpenDialogOptions) =>
      ipcRenderer.invoke(IPC_DIALOG.SELECT_DIRECTORY, options),
  },

  // Vehicle operations
  vehicle: {
    connect: (config: unknown, vehicleId?: string) =>
      ipcRenderer.invoke(IPC_VEHICLE.CONNECT, { config, vehicleId }),
    disconnect: (vehicleId: string) => ipcRenderer.invoke(IPC_VEHICLE.DISCONNECT, vehicleId),
    getConnections: () => ipcRenderer.invoke(IPC_VEHICLE.GET_CONNECTIONS),
    scanSerialPorts: () => ipcRenderer.invoke(IPC_VEHICLE.SCAN_SERIAL_PORTS),

    // Events
    onConnected: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_VEHICLE.CONNECTED, callback);
      return () => ipcRenderer.removeListener(IPC_VEHICLE.CONNECTED, callback);
    },
    onDisconnected: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_VEHICLE.DISCONNECTED, callback);
      return () => ipcRenderer.removeListener(IPC_VEHICLE.DISCONNECTED, callback);
    },
    onConnectionError: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_VEHICLE.CONNECTION_ERROR, callback);
      return () => ipcRenderer.removeListener(IPC_VEHICLE.CONNECTION_ERROR, callback);
    },
    onHeartbeat: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_VEHICLE.HEARTBEAT, callback);
      return () => ipcRenderer.removeListener(IPC_VEHICLE.HEARTBEAT, callback);
    },
  },

  // Telemetry
  telemetry: {
    onUpdate: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_TELEMETRY.UPDATE, callback);
      return () => ipcRenderer.removeListener(IPC_TELEMETRY.UPDATE, callback);
    },
    onPosition: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_TELEMETRY.POSITION, callback);
      return () => ipcRenderer.removeListener(IPC_TELEMETRY.POSITION, callback);
    },
    onAttitude: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_TELEMETRY.ATTITUDE, callback);
      return () => ipcRenderer.removeListener(IPC_TELEMETRY.ATTITUDE, callback);
    },
    onBattery: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_TELEMETRY.BATTERY, callback);
      return () => ipcRenderer.removeListener(IPC_TELEMETRY.BATTERY, callback);
    },
  },

  // Commands
  command: {
    arm: (vehicleId: string) => ipcRenderer.invoke(IPC_COMMAND.ARM, { vehicleId }),
    disarm: (vehicleId: string) => ipcRenderer.invoke(IPC_COMMAND.DISARM, { vehicleId }),
    takeoff: (vehicleId: string, altitude: number) =>
      ipcRenderer.invoke(IPC_COMMAND.TAKEOFF, { vehicleId, altitude }),
    land: (vehicleId: string) => ipcRenderer.invoke(IPC_COMMAND.LAND, { vehicleId }),
    rtl: (vehicleId: string) => ipcRenderer.invoke(IPC_COMMAND.RTL, { vehicleId }),
    setMode: (vehicleId: string, mode: number) =>
      ipcRenderer.invoke(IPC_COMMAND.SET_MODE, { vehicleId, mode }),
    reposition: (vehicleId: string, latitude: number, longitude: number, altitude: number) =>
      ipcRenderer.invoke(IPC_COMMAND.REPOSITION, { vehicleId, latitude, longitude, altitude }),

    // Events
    onAck: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_COMMAND.ACK, callback);
      return () => ipcRenderer.removeListener(IPC_COMMAND.ACK, callback);
    },
    onRejected: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_COMMAND.REJECTED, callback);
      return () => ipcRenderer.removeListener(IPC_COMMAND.REJECTED, callback);
    },
  },

  // Mission operations
  mission: {
    upload: (vehicleId: string, mission: unknown) =>
      ipcRenderer.invoke(IPC_MISSION.UPLOAD, { vehicleId, mission }),
    download: (vehicleId: string) => ipcRenderer.invoke(IPC_MISSION.DOWNLOAD, { vehicleId }),
    clear: (vehicleId: string) => ipcRenderer.invoke(IPC_MISSION.CLEAR, { vehicleId }),
    setCurrent: (vehicleId: string, seq: number) =>
      ipcRenderer.invoke(IPC_MISSION.SET_CURRENT, { vehicleId, seq }),

    // Local storage
    save: (mission: unknown) => ipcRenderer.invoke(IPC_MISSION.SAVE, mission),
    load: (missionId: string) => ipcRenderer.invoke(IPC_MISSION.LOAD, missionId),
    delete: (missionId: string) => ipcRenderer.invoke(IPC_MISSION.DELETE, missionId),
    list: () => ipcRenderer.invoke(IPC_MISSION.LIST),

    // Events
    onUploadProgress: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_MISSION.UPLOAD_PROGRESS, callback);
      return () => ipcRenderer.removeListener(IPC_MISSION.UPLOAD_PROGRESS, callback);
    },
    onUploadComplete: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_MISSION.UPLOAD_COMPLETE, callback);
      return () => ipcRenderer.removeListener(IPC_MISSION.UPLOAD_COMPLETE, callback);
    },
    onDownloadComplete: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_MISSION.DOWNLOAD_COMPLETE, callback);
      return () => ipcRenderer.removeListener(IPC_MISSION.DOWNLOAD_COMPLETE, callback);
    },
    onCurrentChanged: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_MISSION.CURRENT_CHANGED, callback);
      return () => ipcRenderer.removeListener(IPC_MISSION.CURRENT_CHANGED, callback);
    },
    onItemReached: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_MISSION.ITEM_REACHED, callback);
      return () => ipcRenderer.removeListener(IPC_MISSION.ITEM_REACHED, callback);
    },
  },

  // Parameters
  parameter: {
    requestList: (vehicleId: string) => ipcRenderer.invoke(IPC_PARAMETER.REQUEST_LIST, vehicleId),
    requestRead: (vehicleId: string, name: string) =>
      ipcRenderer.invoke(IPC_PARAMETER.REQUEST_READ, { vehicleId, name }),
    set: (vehicleId: string, name: string, value: number) =>
      ipcRenderer.invoke(IPC_PARAMETER.SET, { vehicleId, name, value }),

    // Events
    onValue: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_PARAMETER.VALUE, callback);
      return () => ipcRenderer.removeListener(IPC_PARAMETER.VALUE, callback);
    },
    onListProgress: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_PARAMETER.LIST_PROGRESS, callback);
      return () => ipcRenderer.removeListener(IPC_PARAMETER.LIST_PROGRESS, callback);
    },
    onListComplete: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_PARAMETER.LIST_COMPLETE, callback);
      return () => ipcRenderer.removeListener(IPC_PARAMETER.LIST_COMPLETE, callback);
    },
  },

  // Messages
  message: {
    onStatusText: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_MESSAGE.STATUS_TEXT, callback);
      return () => ipcRenderer.removeListener(IPC_MESSAGE.STATUS_TEXT, callback);
    },
    onLog: (callback: IpcCallback) => {
      ipcRenderer.on(IPC_MESSAGE.LOG, callback);
      return () => ipcRenderer.removeListener(IPC_MESSAGE.LOG, callback);
    },
  },

  // Settings
  settings: {
    get: () => ipcRenderer.invoke(IPC_SETTINGS.GET),
    set: (settings: unknown) => ipcRenderer.invoke(IPC_SETTINGS.SET, settings),
    reset: () => ipcRenderer.invoke(IPC_SETTINGS.RESET),
  },

  // Database
  database: {
    vehicleList: () => ipcRenderer.invoke(IPC_DATABASE.VEHICLE_LIST),
    missionList: () => ipcRenderer.invoke(IPC_DATABASE.MISSION_LIST),
    flightLogList: () => ipcRenderer.invoke(IPC_DATABASE.FLIGHT_LOG_LIST),
  },
};

// Expose the API to the renderer
contextBridge.exposeInMainWorld('electronAPI', electronAPI);

// Type declaration for the renderer
export type ElectronAPI = typeof electronAPI;
