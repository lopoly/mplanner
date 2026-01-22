/**
 * Application constants for Airlogix Ground Control
 */

// Application Info
export const APP_NAME = 'Airlogix Ground Control';
export const APP_VERSION = '0.1.0';
export const APP_ID = 'io.airlogix.ground-control';

// MAVLink Constants
export const MAVLINK_SYSTEM_ID_GCS = 255;
export const MAVLINK_COMPONENT_ID_GCS = 190;
export const MAVLINK_HEARTBEAT_INTERVAL_MS = 1000;
export const MAVLINK_CONNECTION_TIMEOUT_MS = 5000;

// Default Connection Settings
export const DEFAULT_SERIAL_BAUD_RATE = 57600;
export const DEFAULT_UDP_PORT = 14550;
export const DEFAULT_TCP_PORT = 5760;

// Telemetry Update Rates
export const TELEMETRY_UPDATE_RATE_MS = 100; // 10Hz
export const POSITION_UPDATE_RATE_MS = 200; // 5Hz
export const ATTITUDE_UPDATE_RATE_MS = 50; // 20Hz

// Map Defaults
export const DEFAULT_MAP_CENTER: [number, number] = [-122.4194, 37.7749]; // San Francisco
export const DEFAULT_MAP_ZOOM = 15;
export const DEFAULT_MAP_STYLE = 'https://demotiles.maplibre.org/style.json';

// Mission Planning
export const MAX_WAYPOINTS = 999;
export const MIN_WAYPOINT_ALTITUDE = 0;
export const MAX_WAYPOINT_ALTITUDE = 10000; // meters
export const DEFAULT_WAYPOINT_ALTITUDE = 50; // meters
export const DEFAULT_LOITER_RADIUS = 50; // meters
export const DEFAULT_ACCEPTANCE_RADIUS = 5; // meters

// Geofence
export const MAX_GEOFENCE_VERTICES = 70;
export const MIN_GEOFENCE_ALTITUDE = 0;
export const MAX_GEOFENCE_ALTITUDE = 10000;

// UI Defaults
export const DEFAULT_PANEL_WIDTH = 320;
export const MIN_PANEL_WIDTH = 200;
export const MAX_PANEL_WIDTH = 600;

// Flight Path Display
export const DEFAULT_FLIGHT_PATH_LENGTH = 1000; // number of points
export const FLIGHT_PATH_SIMPLIFICATION_THRESHOLD = 0.00001; // degrees

// Status Colors (CSS variables)
export const STATUS_COLORS = {
  success: '#22c55e',
  warning: '#eab308',
  danger: '#ef4444',
  info: '#3b82f6',
  inactive: '#6b7280',
} as const;

// Battery Thresholds
export const BATTERY_WARNING_THRESHOLD = 30; // percent
export const BATTERY_CRITICAL_THRESHOLD = 15; // percent

// GPS Quality Thresholds
export const GPS_HDOP_GOOD = 1.5;
export const GPS_HDOP_ACCEPTABLE = 2.5;
export const GPS_MIN_SATELLITES = 6;

// Altitude Display Modes
export enum AltitudeReference {
  MSL = 'MSL', // Mean Sea Level
  AGL = 'AGL', // Above Ground Level
  RELATIVE = 'RELATIVE', // Relative to home
}

// Speed Units
export const METERS_PER_SECOND_TO_KMH = 3.6;
export const METERS_PER_SECOND_TO_MPH = 2.237;
export const METERS_PER_SECOND_TO_KNOTS = 1.944;

// Distance Units
export const METERS_TO_FEET = 3.281;
export const METERS_TO_MILES = 0.000621371;
export const METERS_TO_NAUTICAL_MILES = 0.000539957;

// File Extensions
export const MISSION_FILE_EXTENSION = '.agcmission';
export const WAYPOINT_FILE_EXTENSION = '.waypoints';
export const PARAMETER_FILE_EXTENSION = '.param';
export const LOG_FILE_EXTENSION = '.tlog';

// Local Storage Keys
export const STORAGE_KEY_SETTINGS = 'agc-settings';
export const STORAGE_KEY_RECENT_CONNECTIONS = 'agc-recent-connections';
export const STORAGE_KEY_RECENT_MISSIONS = 'agc-recent-missions';
export const STORAGE_KEY_PANEL_LAYOUT = 'agc-panel-layout';

// Database
export const DATABASE_NAME = 'airlogix.db';
export const DATABASE_VERSION = 1;

// Keyboard Shortcuts
export const SHORTCUTS = {
  CONNECT: 'Ctrl+Shift+C',
  DISCONNECT: 'Ctrl+Shift+D',
  NEW_MISSION: 'Ctrl+N',
  OPEN_MISSION: 'Ctrl+O',
  SAVE_MISSION: 'Ctrl+S',
  UPLOAD_MISSION: 'Ctrl+U',
  DOWNLOAD_MISSION: 'Ctrl+Shift+U',
  ARM: 'Ctrl+A',
  DISARM: 'Ctrl+Shift+A',
  TAKEOFF: 'Ctrl+T',
  LAND: 'Ctrl+L',
  RTL: 'Ctrl+R',
  TOGGLE_TELEMETRY: 'F1',
  TOGGLE_MISSION: 'F2',
  TOGGLE_PARAMETERS: 'F3',
  TOGGLE_MESSAGES: 'F4',
  CENTER_MAP: 'Home',
  ZOOM_IN: '+',
  ZOOM_OUT: '-',
} as const;
