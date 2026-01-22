//! UDP connection implementation

use super::ConnectionError;
use std::net::{SocketAddr, UdpSocket};
use std::time::Duration;

/// Default receive timeout in milliseconds
const DEFAULT_TIMEOUT_MS: u64 = 100;

/// UDP connection wrapper
pub struct UdpConnection {
    socket: UdpSocket,
    remote_addr: Option<SocketAddr>,
}

impl UdpConnection {
    /// Create a new UDP connection bound to a local port
    pub fn bind(local_port: u16) -> Result<Self, ConnectionError> {
        let addr = format!("0.0.0.0:{}", local_port);
        let socket = UdpSocket::bind(&addr)
            .map_err(|e| ConnectionError::Network(format!("Failed to bind UDP socket: {}", e)))?;

        socket
            .set_read_timeout(Some(Duration::from_millis(DEFAULT_TIMEOUT_MS)))
            .map_err(|e| ConnectionError::Network(format!("Failed to set timeout: {}", e)))?;

        socket
            .set_nonblocking(false)
            .map_err(|e| ConnectionError::Network(format!("Failed to set blocking mode: {}", e)))?;

        Ok(Self {
            socket,
            remote_addr: None,
        })
    }

    /// Connect to a remote address (for sending)
    pub fn connect(&mut self, addr: SocketAddr) -> Result<(), ConnectionError> {
        self.socket
            .connect(addr)
            .map_err(|e| ConnectionError::Network(format!("Failed to connect: {}", e)))?;
        self.remote_addr = Some(addr);
        Ok(())
    }

    /// Receive data from the socket
    pub fn recv(&self, buf: &mut [u8]) -> Result<(usize, SocketAddr), ConnectionError> {
        self.socket
            .recv_from(buf)
            .map_err(|e| ConnectionError::Network(format!("Failed to receive: {}", e)))
    }

    /// Send data to the connected remote address
    pub fn send(&self, buf: &[u8]) -> Result<usize, ConnectionError> {
        self.socket
            .send(buf)
            .map_err(|e| ConnectionError::Network(format!("Failed to send: {}", e)))
    }

    /// Send data to a specific address
    pub fn send_to(&self, buf: &[u8], addr: SocketAddr) -> Result<usize, ConnectionError> {
        self.socket
            .send_to(buf, addr)
            .map_err(|e| ConnectionError::Network(format!("Failed to send: {}", e)))
    }

    /// Get the local address
    pub fn local_addr(&self) -> Result<SocketAddr, ConnectionError> {
        self.socket
            .local_addr()
            .map_err(|e| ConnectionError::Network(format!("Failed to get local address: {}", e)))
    }

    /// Get the remote address if connected
    pub fn remote_addr(&self) -> Option<SocketAddr> {
        self.remote_addr
    }
}
