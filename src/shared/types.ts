/**
 * Core type definitions for Airlogix Ground Control
 * These types are shared between main process and renderer
 */

// ============================================
// Vehicle Types
// ============================================

export enum VehicleType {
  COPTER = 'COPTER',
  PLANE = 'PLANE',
  ROVER = 'ROVER',
  SUB = 'SUB',
}

export enum ConnectionStatus {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR',
}

export enum ConnectionProtocol {
  SERIAL = 'SERIAL',
  UDP = 'UDP',
  TCP = 'TCP',
}

export interface VehicleCapabilities {
  hasGimbal: boolean;
  hasCamera: boolean;
  hasRangefinder: boolean;
  hasOpticalFlow: boolean;
  hasTerrainData: boolean;
  supportsRemoteId: boolean;
}

export interface ParameterValue {
  name: string;
  value: number;
  type: number;
  index: number;
}

export interface Vehicle {
  id: string;
  name: string;
  type: VehicleType;
  firmwareVersion: string;
  systemId: number;
  componentId: number;
  connectionUri: string;
  status: ConnectionStatus;
  lastSeen: Date;
  parameters: Map<string, ParameterValue>;
  capabilities: VehicleCapabilities;
}

// ============================================
// Mission Types
// ============================================

export enum MissionStatus {
  DRAFT = 'DRAFT',
  READY = 'READY',
  UPLOADED = 'UPLOADED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  ABORTED = 'ABORTED',
}

export enum MAVCmd {
  NAV_WAYPOINT = 16,
  NAV_LOITER_UNLIM = 17,
  NAV_LOITER_TURNS = 18,
  NAV_LOITER_TIME = 19,
  NAV_RETURN_TO_LAUNCH = 20,
  NAV_LAND = 21,
  NAV_TAKEOFF = 22,
  NAV_LAND_LOCAL = 23,
  NAV_TAKEOFF_LOCAL = 24,
  NAV_FOLLOW = 25,
  NAV_CONTINUE_AND_CHANGE_ALT = 30,
  NAV_LOITER_TO_ALT = 31,
  DO_FOLLOW = 32,
  DO_FOLLOW_REPOSITION = 33,
  NAV_ROI = 80,
  NAV_PATHPLANNING = 81,
  NAV_SPLINE_WAYPOINT = 82,
  NAV_VTOL_TAKEOFF = 84,
  NAV_VTOL_LAND = 85,
  NAV_GUIDED_ENABLE = 92,
  NAV_DELAY = 93,
  NAV_PAYLOAD_PLACE = 94,
  NAV_LAST = 95,
  CONDITION_DELAY = 112,
  CONDITION_CHANGE_ALT = 113,
  CONDITION_DISTANCE = 114,
  CONDITION_YAW = 115,
  CONDITION_LAST = 159,
  DO_SET_MODE = 176,
  DO_JUMP = 177,
  DO_CHANGE_SPEED = 178,
  DO_SET_HOME = 179,
  DO_SET_PARAMETER = 180,
  DO_SET_RELAY = 181,
  DO_REPEAT_RELAY = 182,
  DO_SET_SERVO = 183,
  DO_REPEAT_SERVO = 184,
  DO_FLIGHTTERMINATION = 185,
  DO_CHANGE_ALTITUDE = 186,
  DO_SET_ACTUATOR = 187,
  DO_LAND_START = 189,
  DO_RALLY_LAND = 190,
  DO_GO_AROUND = 191,
  DO_REPOSITION = 192,
  DO_PAUSE_CONTINUE = 193,
  DO_SET_REVERSE = 194,
  DO_SET_ROI_LOCATION = 195,
  DO_SET_ROI_WPNEXT_OFFSET = 196,
  DO_SET_ROI_NONE = 197,
  DO_SET_ROI_SYSID = 198,
  DO_CONTROL_VIDEO = 200,
  DO_SET_ROI = 201,
  DO_DIGICAM_CONFIGURE = 202,
  DO_DIGICAM_CONTROL = 203,
  DO_MOUNT_CONFIGURE = 204,
  DO_MOUNT_CONTROL = 205,
  DO_SET_CAM_TRIGG_DIST = 206,
  DO_FENCE_ENABLE = 207,
  DO_PARACHUTE = 208,
  DO_MOTOR_TEST = 209,
  DO_INVERTED_FLIGHT = 210,
  DO_GRIPPER = 211,
  DO_AUTOTUNE_ENABLE = 212,
  NAV_SET_YAW_SPEED = 213,
  DO_SET_CAM_TRIGG_INTERVAL = 214,
  DO_MOUNT_CONTROL_QUAT = 220,
  DO_GUIDED_MASTER = 221,
  DO_GUIDED_LIMITS = 222,
  DO_ENGINE_CONTROL = 223,
  DO_SET_MISSION_CURRENT = 224,
  DO_LAST = 240,
  PREFLIGHT_CALIBRATION = 241,
  PREFLIGHT_SET_SENSOR_OFFSETS = 242,
  PREFLIGHT_UAVCAN = 243,
  PREFLIGHT_STORAGE = 245,
  PREFLIGHT_REBOOT_SHUTDOWN = 246,
  OVERRIDE_GOTO = 252,
  OBLIQUE_SURVEY = 260,
  MISSION_START = 300,
  ACTUATOR_TEST = 310,
  CONFIGURE_ACTUATOR = 311,
  COMPONENT_ARM_DISARM = 400,
  RUN_PREARM_CHECKS = 401,
  ILLUMINATOR_ON_OFF = 405,
  GET_HOME_POSITION = 410,
  INJECT_FAILURE = 420,
  START_RX_PAIR = 500,
  GET_MESSAGE_INTERVAL = 510,
  SET_MESSAGE_INTERVAL = 511,
  REQUEST_MESSAGE = 512,
  REQUEST_PROTOCOL_VERSION = 519,
  REQUEST_AUTOPILOT_CAPABILITIES = 520,
  REQUEST_CAMERA_INFORMATION = 521,
  REQUEST_CAMERA_SETTINGS = 522,
  REQUEST_STORAGE_INFORMATION = 525,
  STORAGE_FORMAT = 526,
  REQUEST_CAMERA_CAPTURE_STATUS = 527,
  REQUEST_FLIGHT_INFORMATION = 528,
  RESET_CAMERA_SETTINGS = 529,
  SET_CAMERA_MODE = 530,
  SET_CAMERA_ZOOM = 531,
  SET_CAMERA_FOCUS = 532,
  SET_STORAGE_USAGE = 533,
  JUMP_TAG = 600,
  DO_JUMP_TAG = 601,
  DO_GIMBAL_MANAGER_PITCHYAW = 1000,
  DO_GIMBAL_MANAGER_CONFIGURE = 1001,
  IMAGE_START_CAPTURE = 2000,
  IMAGE_STOP_CAPTURE = 2001,
  REQUEST_CAMERA_IMAGE_CAPTURE = 2002,
  DO_TRIGGER_CONTROL = 2003,
  CAMERA_TRACK_POINT = 2004,
  CAMERA_TRACK_RECTANGLE = 2005,
  CAMERA_STOP_TRACKING = 2010,
  VIDEO_START_CAPTURE = 2500,
  VIDEO_STOP_CAPTURE = 2501,
  VIDEO_START_STREAMING = 2502,
  VIDEO_STOP_STREAMING = 2503,
  REQUEST_VIDEO_STREAM_INFORMATION = 2504,
  REQUEST_VIDEO_STREAM_STATUS = 2505,
  LOGGING_START = 2510,
  LOGGING_STOP = 2511,
  AIRFRAME_CONFIGURATION = 2520,
  CONTROL_HIGH_LATENCY = 2600,
  PANORAMA_CREATE = 2800,
  DO_VTOL_TRANSITION = 3000,
  ARM_AUTHORIZATION_REQUEST = 3001,
  SET_GUIDED_SUBMODE_STANDARD = 4000,
  SET_GUIDED_SUBMODE_CIRCLE = 4001,
  CONDITION_GATE = 4501,
  NAV_FENCE_RETURN_POINT = 5000,
  NAV_FENCE_POLYGON_VERTEX_INCLUSION = 5001,
  NAV_FENCE_POLYGON_VERTEX_EXCLUSION = 5002,
  NAV_FENCE_CIRCLE_INCLUSION = 5003,
  NAV_FENCE_CIRCLE_EXCLUSION = 5004,
  NAV_RALLY_POINT = 5100,
  UAVCAN_GET_NODE_INFO = 5200,
  DO_SET_SAFETY_SWITCH_STATE = 5300,
  DO_ADSB_OUT_IDENT = 10001,
  PAYLOAD_PREPARE_DEPLOY = 30001,
  PAYLOAD_CONTROL_DEPLOY = 30002,
  FIXED_MAG_CAL_YAW = 42006,
  DO_WINCH = 42600,
  WAYPOINT_USER_1 = 31000,
  WAYPOINT_USER_2 = 31001,
  WAYPOINT_USER_3 = 31002,
  WAYPOINT_USER_4 = 31003,
  WAYPOINT_USER_5 = 31004,
  SPATIAL_USER_1 = 31005,
  SPATIAL_USER_2 = 31006,
  SPATIAL_USER_3 = 31007,
  SPATIAL_USER_4 = 31008,
  SPATIAL_USER_5 = 31009,
  USER_1 = 31010,
  USER_2 = 31011,
  USER_3 = 31012,
  USER_4 = 31013,
  USER_5 = 31014,
}

export enum MAVFrame {
  GLOBAL = 0,
  LOCAL_NED = 1,
  MISSION = 2,
  GLOBAL_RELATIVE_ALT = 3,
  LOCAL_ENU = 4,
  GLOBAL_INT = 5,
  GLOBAL_RELATIVE_ALT_INT = 6,
  LOCAL_OFFSET_NED = 7,
  BODY_NED = 8,
  BODY_OFFSET_NED = 9,
  GLOBAL_TERRAIN_ALT = 10,
  GLOBAL_TERRAIN_ALT_INT = 11,
  BODY_FRD = 12,
  RESERVED_13 = 13,
  RESERVED_14 = 14,
  RESERVED_15 = 15,
  RESERVED_16 = 16,
  RESERVED_17 = 17,
  RESERVED_18 = 18,
  RESERVED_19 = 19,
  LOCAL_FRD = 20,
  LOCAL_FLU = 21,
}

export interface MissionItem {
  seq: number;
  command: MAVCmd;
  frame: MAVFrame;
  param1: number;
  param2: number;
  param3: number;
  param4: number;
  latitude: number;
  longitude: number;
  altitude: number;
  autocontinue: boolean;
}

export interface GeoCoordinate {
  latitude: number;
  longitude: number;
  altitude?: number;
}

export interface GeofenceVertex extends GeoCoordinate {
  index: number;
}

export enum GeofenceType {
  INCLUSION = 'INCLUSION',
  EXCLUSION = 'EXCLUSION',
}

export interface Geofence {
  id: string;
  name: string;
  type: GeofenceType;
  vertices: GeofenceVertex[];
  maxAltitude?: number;
  minAltitude?: number;
  enabled: boolean;
}

export interface RallyPoint extends GeoCoordinate {
  id: string;
  name?: string;
  isLandingPoint: boolean;
}

export interface ComplianceMetadata {
  pilotId?: string;
  pilotName?: string;
  operatorId?: string;
  preflightChecklistCompleted: boolean;
  preflightChecklistTimestamp?: Date;
  remoteIdEnabled: boolean;
  airspaceAuthorization?: string;
  notes?: string;
}

export interface Mission {
  id: string;
  name: string;
  description?: string;
  vehicleId?: string;
  items: MissionItem[];
  geofence?: Geofence;
  rallyPoints: RallyPoint[];
  createdAt: Date;
  updatedAt: Date;
  status: MissionStatus;
  complianceData?: ComplianceMetadata;
}

// ============================================
// Telemetry Types
// ============================================

export enum GPSFixType {
  NO_GPS = 0,
  NO_FIX = 1,
  FIX_2D = 2,
  FIX_3D = 3,
  DGPS = 4,
  RTK_FLOAT = 5,
  RTK_FIXED = 6,
  STATIC = 7,
  PPP = 8,
}

export enum MAVState {
  UNINIT = 0,
  BOOT = 1,
  CALIBRATING = 2,
  STANDBY = 3,
  ACTIVE = 4,
  CRITICAL = 5,
  EMERGENCY = 6,
  POWEROFF = 7,
  FLIGHT_TERMINATION = 8,
}

export interface Position {
  lat: number;
  lon: number;
  altMSL: number;
  altAGL: number;
}

export interface Attitude {
  roll: number;
  pitch: number;
  yaw: number;
}

export interface Velocity {
  groundspeed: number;
  airspeed: number;
  climbRate: number;
}

export interface BatteryStatus {
  voltage: number;
  current: number;
  remaining: number;
}

export interface GPSStatus {
  fixType: GPSFixType;
  satellites: number;
  hdop: number;
}

export interface VehicleTelemetry {
  timestamp: number;
  position: Position;
  attitude: Attitude;
  velocity: Velocity;
  battery: BatteryStatus;
  gps: GPSStatus;
  flightMode: string;
  armed: boolean;
  systemStatus: MAVState;
}

// ============================================
// Flight Mode Types
// ============================================

export const CopterFlightModes: Record<number, string> = {
  0: 'STABILIZE',
  1: 'ACRO',
  2: 'ALT_HOLD',
  3: 'AUTO',
  4: 'GUIDED',
  5: 'LOITER',
  6: 'RTL',
  7: 'CIRCLE',
  9: 'LAND',
  11: 'DRIFT',
  13: 'SPORT',
  14: 'FLIP',
  15: 'AUTOTUNE',
  16: 'POSHOLD',
  17: 'BRAKE',
  18: 'THROW',
  19: 'AVOID_ADSB',
  20: 'GUIDED_NOGPS',
  21: 'SMART_RTL',
  22: 'FLOWHOLD',
  23: 'FOLLOW',
  24: 'ZIGZAG',
  25: 'SYSTEMID',
  26: 'AUTOROTATE',
  27: 'AUTO_RTL',
};

export const PlaneFlightModes: Record<number, string> = {
  0: 'MANUAL',
  1: 'CIRCLE',
  2: 'STABILIZE',
  3: 'TRAINING',
  4: 'ACRO',
  5: 'FBWA',
  6: 'FBWB',
  7: 'CRUISE',
  8: 'AUTOTUNE',
  10: 'AUTO',
  11: 'RTL',
  12: 'LOITER',
  13: 'TAKEOFF',
  14: 'AVOID_ADSB',
  15: 'GUIDED',
  17: 'QSTABILIZE',
  18: 'QHOVER',
  19: 'QLOITER',
  20: 'QLAND',
  21: 'QRTL',
  22: 'QAUTOTUNE',
  23: 'QACRO',
  24: 'THERMAL',
  25: 'LOITER_ALT_QLAND',
};

export const RoverFlightModes: Record<number, string> = {
  0: 'MANUAL',
  1: 'ACRO',
  3: 'STEERING',
  4: 'HOLD',
  5: 'LOITER',
  6: 'FOLLOW',
  7: 'SIMPLE',
  10: 'AUTO',
  11: 'RTL',
  12: 'SMART_RTL',
  15: 'GUIDED',
};

// ============================================
// UI Types
// ============================================

export interface MapViewport {
  center: [number, number];
  zoom: number;
  bearing: number;
  pitch: number;
}

export enum PanelId {
  TELEMETRY = 'telemetry',
  MISSION = 'mission',
  PARAMETERS = 'parameters',
  MESSAGES = 'messages',
  VIDEO = 'video',
  FLEET = 'fleet',
}

export interface PanelState {
  id: PanelId;
  visible: boolean;
  width?: number;
  height?: number;
  position?: { x: number; y: number };
}

export interface AppSettings {
  theme: 'dark' | 'light';
  units: 'metric' | 'imperial';
  mapStyle: string;
  defaultConnectionUri: string;
  telemetryUpdateRate: number;
  showFlightPath: boolean;
  flightPathLength: number;
  enableSounds: boolean;
  enableNotifications: boolean;
}

// ============================================
// Event Types
// ============================================

export interface VehicleEvent {
  timestamp: Date;
  vehicleId: string;
  type: 'info' | 'warning' | 'error' | 'critical';
  message: string;
  data?: Record<string, unknown>;
}

export interface StatusMessage {
  timestamp: Date;
  severity: number;
  text: string;
}

// ============================================
// Connection Configuration
// ============================================

export interface SerialConnectionConfig {
  protocol: ConnectionProtocol.SERIAL;
  port: string;
  baudRate: number;
}

export interface UDPConnectionConfig {
  protocol: ConnectionProtocol.UDP;
  host: string;
  port: number;
  localPort?: number;
}

export interface TCPConnectionConfig {
  protocol: ConnectionProtocol.TCP;
  host: string;
  port: number;
}

export type ConnectionConfig =
  | SerialConnectionConfig
  | UDPConnectionConfig
  | TCPConnectionConfig;

export function parseConnectionUri(uri: string): ConnectionConfig | null {
  const serialMatch = uri.match(/^serial:\/\/(.+):(\d+)$/);
  if (serialMatch) {
    return {
      protocol: ConnectionProtocol.SERIAL,
      port: serialMatch[1],
      baudRate: parseInt(serialMatch[2], 10),
    };
  }

  const udpMatch = uri.match(/^udp:\/\/(.+):(\d+)$/);
  if (udpMatch) {
    return {
      protocol: ConnectionProtocol.UDP,
      host: udpMatch[1],
      port: parseInt(udpMatch[2], 10),
    };
  }

  const tcpMatch = uri.match(/^tcp:\/\/(.+):(\d+)$/);
  if (tcpMatch) {
    return {
      protocol: ConnectionProtocol.TCP,
      host: tcpMatch[1],
      port: parseInt(tcpMatch[2], 10),
    };
  }

  return null;
}

export function buildConnectionUri(config: ConnectionConfig): string {
  switch (config.protocol) {
    case ConnectionProtocol.SERIAL:
      return `serial://${config.port}:${config.baudRate}`;
    case ConnectionProtocol.UDP:
      return `udp://${config.host}:${config.port}`;
    case ConnectionProtocol.TCP:
      return `tcp://${config.host}:${config.port}`;
  }
}
