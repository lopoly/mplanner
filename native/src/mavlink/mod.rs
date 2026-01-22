//! MAVLink protocol handling

use napi::bindgen_prelude::*;
use napi_derive::napi;

/// MAVLink message types we handle
#[napi(string_enum)]
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum MavMessageType {
    /// Heartbeat message
    Heartbeat,
    /// System status message
    SysStatus,
    /// GPS raw data
    GpsRawInt,
    /// Global position
    GlobalPositionInt,
    /// Attitude (orientation)
    Attitude,
    /// VFR HUD data
    VfrHud,
    /// Mission current item
    MissionCurrent,
    /// Mission item reached
    MissionItemReached,
    /// Status text message
    Statustext,
    /// Parameter value
    ParamValue,
    /// Command acknowledgement
    CommandAck,
    /// Mission count
    MissionCount,
    /// Mission item (int variant)
    MissionItemInt,
    /// Mission request
    MissionRequest,
    /// Other message type
    Other,
}

/// MAVLink command types
#[napi]
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum MavCommand {
    /// Arm/disarm vehicle
    ComponentArmDisarm = 400,
    /// Navigate to waypoint
    NavWaypoint = 16,
    /// Return to launch
    NavReturnToLaunch = 20,
    /// Land at current position
    NavLand = 21,
    /// Takeoff from current position
    NavTakeoff = 22,
    /// Set flight mode
    DoSetMode = 176,
    /// Reposition vehicle
    DoReposition = 192,
    /// Set home position
    DoSetHome = 179,
}

/// MAVLink 2 header structure
#[napi(object)]
#[derive(Debug, Clone)]
pub struct MavHeader {
    /// System ID
    pub system_id: u8,
    /// Component ID
    pub component_id: u8,
    /// Sequence number
    pub sequence: u8,
}

/// Parsed telemetry data from MAVLink messages
#[napi(object)]
#[derive(Debug, Clone, Default)]
pub struct TelemetryData {
    /// Timestamp in milliseconds
    pub timestamp: i64,
    /// Latitude (degrees * 1e7)
    pub latitude: i32,
    /// Longitude (degrees * 1e7)
    pub longitude: i32,
    /// Altitude MSL in millimeters
    pub altitude_msl: i32,
    /// Altitude relative to home in millimeters
    pub altitude_rel: i32,
    /// Roll angle in centidegrees
    pub roll: i16,
    /// Pitch angle in centidegrees
    pub pitch: i16,
    /// Yaw angle in centidegrees
    pub yaw: u16,
    /// Ground speed in cm/s
    pub groundspeed: u16,
    /// Airspeed in cm/s
    pub airspeed: u16,
    /// Climb rate in cm/s
    pub climb_rate: i16,
    /// Battery voltage in mV
    pub battery_voltage: u16,
    /// Battery current in cA
    pub battery_current: i16,
    /// Battery remaining percentage
    pub battery_remaining: i8,
    /// GPS fix type
    pub gps_fix_type: u8,
    /// Number of visible satellites
    pub satellites_visible: u8,
    /// HDOP in cm
    pub hdop: u16,
}

/// Parse a MAVLink heartbeat to get vehicle type
#[napi]
pub fn parse_heartbeat_vehicle_type(mavtype: u8) -> String {
    match mavtype {
        1 => "Fixed Wing".to_string(),
        2 => "Quadrotor".to_string(),
        3 => "Coaxial".to_string(),
        4 => "Helicopter".to_string(),
        10 => "Ground Rover".to_string(),
        11 => "Surface Boat".to_string(),
        12 => "Submarine".to_string(),
        13 => "Hexarotor".to_string(),
        14 => "Octorotor".to_string(),
        15 => "Tricopter".to_string(),
        _ => format!("Unknown ({})", mavtype),
    }
}

/// Get the flight mode name for a given mode number
#[napi]
pub fn get_flight_mode_name(vehicle_type: u8, mode: u8) -> String {
    // Copter modes
    if vehicle_type == 2 || vehicle_type == 13 || vehicle_type == 14 || vehicle_type == 15 {
        return match mode {
            0 => "STABILIZE",
            1 => "ACRO",
            2 => "ALT_HOLD",
            3 => "AUTO",
            4 => "GUIDED",
            5 => "LOITER",
            6 => "RTL",
            7 => "CIRCLE",
            9 => "LAND",
            16 => "POSHOLD",
            17 => "BRAKE",
            21 => "SMART_RTL",
            _ => "UNKNOWN",
        }
        .to_string();
    }

    // Plane modes
    if vehicle_type == 1 {
        return match mode {
            0 => "MANUAL",
            1 => "CIRCLE",
            2 => "STABILIZE",
            5 => "FBWA",
            6 => "FBWB",
            7 => "CRUISE",
            10 => "AUTO",
            11 => "RTL",
            12 => "LOITER",
            15 => "GUIDED",
            _ => "UNKNOWN",
        }
        .to_string();
    }

    // Rover modes
    if vehicle_type == 10 {
        return match mode {
            0 => "MANUAL",
            4 => "HOLD",
            5 => "LOITER",
            10 => "AUTO",
            11 => "RTL",
            15 => "GUIDED",
            _ => "UNKNOWN",
        }
        .to_string();
    }

    format!("MODE_{}", mode)
}
