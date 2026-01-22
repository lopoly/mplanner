//! Vehicle state management

use napi::bindgen_prelude::*;
use napi_derive::napi;
use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::RwLock;

/// Vehicle type enumeration
#[napi(string_enum)]
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum VehicleType {
    /// Multicopter (quadcopter, hexacopter, etc.)
    Copter,
    /// Fixed-wing airplane
    Plane,
    /// Ground rover
    Rover,
    /// Submarine
    Sub,
    /// Unknown vehicle type
    Unknown,
}

/// Vehicle arm state
#[napi(string_enum)]
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ArmState {
    /// Vehicle is disarmed
    Disarmed,
    /// Vehicle is armed and ready
    Armed,
    /// Arming in progress
    Arming,
    /// Disarming in progress
    Disarming,
}

/// Vehicle state information
#[napi(object)]
#[derive(Debug, Clone)]
pub struct VehicleState {
    /// Vehicle ID
    pub id: String,
    /// Vehicle type
    pub vehicle_type: VehicleType,
    /// MAVLink system ID
    pub system_id: u8,
    /// MAVLink component ID
    pub component_id: u8,
    /// Firmware version string
    pub firmware_version: String,
    /// Current arm state
    pub arm_state: ArmState,
    /// Current flight mode
    pub flight_mode: String,
    /// Flight mode number
    pub flight_mode_num: u8,
    /// Is vehicle in failsafe
    pub in_failsafe: bool,
    /// Last heartbeat timestamp
    pub last_heartbeat_ms: i64,
}

impl Default for VehicleState {
    fn default() -> Self {
        Self {
            id: String::new(),
            vehicle_type: VehicleType::Unknown,
            system_id: 1,
            component_id: 1,
            firmware_version: String::new(),
            arm_state: ArmState::Disarmed,
            flight_mode: "UNKNOWN".to_string(),
            flight_mode_num: 0,
            in_failsafe: false,
            last_heartbeat_ms: 0,
        }
    }
}

/// Vehicle manager for tracking multiple vehicles
#[napi]
pub struct VehicleManager {
    vehicles: Arc<RwLock<HashMap<String, VehicleState>>>,
}

#[napi]
impl VehicleManager {
    /// Create a new vehicle manager
    #[napi(constructor)]
    pub fn new() -> Self {
        Self {
            vehicles: Arc::new(RwLock::new(HashMap::new())),
        }
    }

    /// Add or update a vehicle
    #[napi]
    pub async fn upsert_vehicle(&self, state: VehicleState) -> Result<()> {
        let mut vehicles = self.vehicles.write().await;
        vehicles.insert(state.id.clone(), state);
        Ok(())
    }

    /// Remove a vehicle
    #[napi]
    pub async fn remove_vehicle(&self, id: String) -> Result<bool> {
        let mut vehicles = self.vehicles.write().await;
        Ok(vehicles.remove(&id).is_some())
    }

    /// Get a vehicle by ID
    #[napi]
    pub async fn get_vehicle(&self, id: String) -> Result<Option<VehicleState>> {
        let vehicles = self.vehicles.read().await;
        Ok(vehicles.get(&id).cloned())
    }

    /// Get all vehicles
    #[napi]
    pub async fn get_all_vehicles(&self) -> Result<Vec<VehicleState>> {
        let vehicles = self.vehicles.read().await;
        Ok(vehicles.values().cloned().collect())
    }

    /// Get the number of tracked vehicles
    #[napi]
    pub async fn vehicle_count(&self) -> Result<u32> {
        let vehicles = self.vehicles.read().await;
        Ok(vehicles.len() as u32)
    }

    /// Update vehicle arm state
    #[napi]
    pub async fn update_arm_state(&self, id: String, arm_state: ArmState) -> Result<bool> {
        let mut vehicles = self.vehicles.write().await;
        if let Some(vehicle) = vehicles.get_mut(&id) {
            vehicle.arm_state = arm_state;
            Ok(true)
        } else {
            Ok(false)
        }
    }

    /// Update vehicle flight mode
    #[napi]
    pub async fn update_flight_mode(
        &self,
        id: String,
        mode: String,
        mode_num: u8,
    ) -> Result<bool> {
        let mut vehicles = self.vehicles.write().await;
        if let Some(vehicle) = vehicles.get_mut(&id) {
            vehicle.flight_mode = mode;
            vehicle.flight_mode_num = mode_num;
            Ok(true)
        } else {
            Ok(false)
        }
    }
}

impl Default for VehicleManager {
    fn default() -> Self {
        Self::new()
    }
}
