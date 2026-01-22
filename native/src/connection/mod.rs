//! Connection management for serial, UDP, and TCP connections

mod serial;
mod tcp;
mod udp;

pub use serial::*;
pub use tcp::*;
pub use udp::*;

use napi::bindgen_prelude::*;
use napi_derive::napi;
use std::sync::Arc;
use thiserror::Error;
use tokio::sync::Mutex;

/// Connection errors
#[derive(Error, Debug)]
pub enum ConnectionError {
    /// Serial port error
    #[error("Serial port error: {0}")]
    Serial(String),

    /// Network error
    #[error("Network error: {0}")]
    Network(String),

    /// Connection timeout
    #[error("Connection timeout")]
    Timeout,

    /// Connection closed
    #[error("Connection closed")]
    Closed,
}

/// Connection protocol type
#[napi(string_enum)]
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ConnectionProtocol {
    /// Serial connection (USB/Radio)
    Serial,
    /// UDP connection
    Udp,
    /// TCP connection
    Tcp,
}

/// Connection configuration
#[napi(object)]
#[derive(Debug, Clone)]
pub struct ConnectionConfig {
    /// Connection protocol
    pub protocol: ConnectionProtocol,
    /// Serial port path or host address
    pub address: String,
    /// Port number (serial baud rate or network port)
    pub port: u32,
}

/// Connection state
#[napi(string_enum)]
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ConnectionState {
    /// Not connected
    Disconnected,
    /// Connecting
    Connecting,
    /// Connected and active
    Connected,
    /// Connection error
    Error,
}

/// Connection handle for managing vehicle connections
#[napi]
pub struct Connection {
    id: String,
    config: ConnectionConfig,
    state: Arc<Mutex<ConnectionState>>,
}

#[napi]
impl Connection {
    /// Create a new connection
    #[napi(constructor)]
    pub fn new(config: ConnectionConfig) -> Self {
        Self {
            id: uuid::Uuid::new_v4().to_string(),
            config,
            state: Arc::new(Mutex::new(ConnectionState::Disconnected)),
        }
    }

    /// Get the connection ID
    #[napi(getter)]
    pub fn id(&self) -> String {
        self.id.clone()
    }

    /// Get the connection configuration
    #[napi(getter)]
    pub fn config(&self) -> ConnectionConfig {
        self.config.clone()
    }

    /// Get the current connection state
    #[napi]
    pub async fn get_state(&self) -> ConnectionState {
        *self.state.lock().await
    }

    /// Connect to the vehicle
    #[napi]
    pub async fn connect(&self) -> Result<()> {
        let mut state = self.state.lock().await;
        *state = ConnectionState::Connecting;

        // TODO: Implement actual connection logic based on protocol
        tracing::info!(
            "Connecting via {:?} to {}:{}",
            self.config.protocol,
            self.config.address,
            self.config.port
        );

        *state = ConnectionState::Connected;
        Ok(())
    }

    /// Disconnect from the vehicle
    #[napi]
    pub async fn disconnect(&self) -> Result<()> {
        let mut state = self.state.lock().await;
        *state = ConnectionState::Disconnected;

        tracing::info!("Disconnected from {}", self.config.address);
        Ok(())
    }

    /// Check if connected
    #[napi]
    pub async fn is_connected(&self) -> bool {
        *self.state.lock().await == ConnectionState::Connected
    }
}

/// Scan for available serial ports
#[napi]
pub fn scan_serial_ports() -> Result<Vec<String>> {
    let ports = serialport::available_ports().map_err(|e| {
        Error::new(
            Status::GenericFailure,
            format!("Failed to enumerate serial ports: {}", e),
        )
    })?;

    Ok(ports.into_iter().map(|p| p.port_name).collect())
}
