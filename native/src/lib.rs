//! Native MAVLink module for Airlogix Ground Control
//!
//! This module provides high-performance MAVLink communication
//! for the Electron-based ground control station.

#![deny(clippy::unwrap_used)]
#![warn(missing_docs)]

use napi::bindgen_prelude::*;
use napi_derive::napi;

mod connection;
mod geofence;
mod mavlink;
mod path;
mod vehicle;

pub use connection::*;
pub use geofence::*;
pub use mavlink::*;
pub use path::*;
pub use vehicle::*;

/// Initialize the native module
#[napi]
pub fn init() -> Result<()> {
    // Initialize tracing for logging
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::from_default_env()
                .add_directive("agc_native=debug".parse().unwrap_or_default()),
        )
        .init();

    tracing::info!("AGC Native module initialized");
    Ok(())
}

/// Get the version of the native module
#[napi]
pub fn get_version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}

/// MAVLink system ID for the GCS
pub const GCS_SYSTEM_ID: u8 = 255;

/// MAVLink component ID for the GCS
pub const GCS_COMPONENT_ID: u8 = 190;
