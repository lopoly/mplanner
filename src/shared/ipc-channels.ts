/**
 * IPC Channel definitions for communication between main and renderer processes
 */

// ============================================
// Vehicle Connection Channels
// ============================================

export const IPC_VEHICLE = {
  // Requests from renderer to main
  CONNECT: 'vehicle:connect',
  DISCONNECT: 'vehicle:disconnect',
  GET_CONNECTIONS: 'vehicle:get-connections',
  SCAN_SERIAL_PORTS: 'vehicle:scan-serial-ports',

  // Events from main to renderer
  CONNECTED: 'vehicle:connected',
  DISCONNECTED: 'vehicle:disconnected',
  CONNECTION_ERROR: 'vehicle:connection-error',
  HEARTBEAT: 'vehicle:heartbeat',
} as const;

// ============================================
// Telemetry Channels
// ============================================

export const IPC_TELEMETRY = {
  // Events from main to renderer
  UPDATE: 'telemetry:update',
  POSITION: 'telemetry:position',
  ATTITUDE: 'telemetry:attitude',
  BATTERY: 'telemetry:battery',
  GPS: 'telemetry:gps',
  VELOCITY: 'telemetry:velocity',
  SYSTEM_STATUS: 'telemetry:system-status',
} as const;

// ============================================
// Mission Channels
// ============================================

export const IPC_MISSION = {
  // Requests from renderer to main
  UPLOAD: 'mission:upload',
  DOWNLOAD: 'mission:download',
  CLEAR: 'mission:clear',
  SET_CURRENT: 'mission:set-current',

  // Events from main to renderer
  UPLOAD_PROGRESS: 'mission:upload-progress',
  UPLOAD_COMPLETE: 'mission:upload-complete',
  DOWNLOAD_COMPLETE: 'mission:download-complete',
  CURRENT_CHANGED: 'mission:current-changed',
  ITEM_REACHED: 'mission:item-reached',

  // Local mission management
  SAVE: 'mission:save',
  LOAD: 'mission:load',
  DELETE: 'mission:delete',
  LIST: 'mission:list',
} as const;

// ============================================
// Command Channels
// ============================================

export const IPC_COMMAND = {
  // Requests from renderer to main
  ARM: 'command:arm',
  DISARM: 'command:disarm',
  TAKEOFF: 'command:takeoff',
  LAND: 'command:land',
  RTL: 'command:rtl',
  GUIDED: 'command:guided',
  SET_MODE: 'command:set-mode',
  REPOSITION: 'command:reposition',
  PAUSE: 'command:pause',
  RESUME: 'command:resume',

  // Events from main to renderer
  ACK: 'command:ack',
  REJECTED: 'command:rejected',
} as const;

// ============================================
// Parameter Channels
// ============================================

export const IPC_PARAMETER = {
  // Requests from renderer to main
  REQUEST_LIST: 'parameter:request-list',
  REQUEST_READ: 'parameter:request-read',
  SET: 'parameter:set',
  SAVE_TO_FILE: 'parameter:save-to-file',
  LOAD_FROM_FILE: 'parameter:load-from-file',

  // Events from main to renderer
  VALUE: 'parameter:value',
  LIST_PROGRESS: 'parameter:list-progress',
  LIST_COMPLETE: 'parameter:list-complete',
  SET_COMPLETE: 'parameter:set-complete',
} as const;

// ============================================
// Message Channels
// ============================================

export const IPC_MESSAGE = {
  // Events from main to renderer
  STATUS_TEXT: 'message:status-text',
  NAMED_VALUE: 'message:named-value',

  // Logging
  LOG: 'message:log',
} as const;

// ============================================
// Database Channels
// ============================================

export const IPC_DATABASE = {
  // Vehicle operations
  VEHICLE_CREATE: 'db:vehicle-create',
  VEHICLE_UPDATE: 'db:vehicle-update',
  VEHICLE_DELETE: 'db:vehicle-delete',
  VEHICLE_GET: 'db:vehicle-get',
  VEHICLE_LIST: 'db:vehicle-list',

  // Mission operations
  MISSION_CREATE: 'db:mission-create',
  MISSION_UPDATE: 'db:mission-update',
  MISSION_DELETE: 'db:mission-delete',
  MISSION_GET: 'db:mission-get',
  MISSION_LIST: 'db:mission-list',

  // Flight log operations
  FLIGHT_LOG_CREATE: 'db:flight-log-create',
  FLIGHT_LOG_UPDATE: 'db:flight-log-update',
  FLIGHT_LOG_GET: 'db:flight-log-get',
  FLIGHT_LOG_LIST: 'db:flight-log-list',
  FLIGHT_LOG_EXPORT: 'db:flight-log-export',
} as const;

// ============================================
// Settings Channels
// ============================================

export const IPC_SETTINGS = {
  GET: 'settings:get',
  SET: 'settings:set',
  RESET: 'settings:reset',
} as const;

// ============================================
// Window Channels
// ============================================

export const IPC_WINDOW = {
  MINIMIZE: 'window:minimize',
  MAXIMIZE: 'window:maximize',
  CLOSE: 'window:close',
  TOGGLE_FULLSCREEN: 'window:toggle-fullscreen',
  TOGGLE_DEV_TOOLS: 'window:toggle-dev-tools',
} as const;

// ============================================
// File Dialog Channels
// ============================================

export const IPC_DIALOG = {
  OPEN_FILE: 'dialog:open-file',
  SAVE_FILE: 'dialog:save-file',
  SELECT_DIRECTORY: 'dialog:select-directory',
} as const;

// ============================================
// Type Definitions for IPC Payloads
// ============================================

import type {
  ConnectionConfig,
  Mission,
  MissionItem,
  VehicleTelemetry,
  ParameterValue,
  AppSettings,
  StatusMessage,
} from './types';

export interface VehicleConnectPayload {
  config: ConnectionConfig;
  vehicleId?: string;
}

export interface VehicleConnectedPayload {
  vehicleId: string;
  systemId: number;
  componentId: number;
  firmwareVersion: string;
}

export interface TelemetryUpdatePayload {
  vehicleId: string;
  telemetry: VehicleTelemetry;
}

export interface MissionUploadPayload {
  vehicleId: string;
  mission: Mission;
}

export interface MissionDownloadPayload {
  vehicleId: string;
}

export interface CommandPayload {
  vehicleId: string;
}

export interface TakeoffPayload extends CommandPayload {
  altitude: number;
}

export interface SetModePayload extends CommandPayload {
  mode: number;
  customMode?: number;
}

export interface RepositionPayload extends CommandPayload {
  latitude: number;
  longitude: number;
  altitude: number;
}

export interface ParameterSetPayload {
  vehicleId: string;
  name: string;
  value: number;
}

export interface CommandAckPayload {
  vehicleId: string;
  command: number;
  result: number;
}

export interface StatusTextPayload {
  vehicleId: string;
  message: StatusMessage;
}

export interface SettingsPayload {
  settings: Partial<AppSettings>;
}
