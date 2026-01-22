//! TCP connection implementation

use super::ConnectionError;
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::time::Duration;

/// Default connection timeout in seconds
const DEFAULT_CONNECT_TIMEOUT_SECS: u64 = 5;

/// Default read timeout in milliseconds
const DEFAULT_TIMEOUT_MS: u64 = 100;

/// TCP connection wrapper
pub struct TcpConnection {
    stream: TcpStream,
}

impl TcpConnection {
    /// Connect to a remote TCP server
    pub fn connect(addr: SocketAddr) -> Result<Self, ConnectionError> {
        let stream = TcpStream::connect_timeout(
            &addr,
            Duration::from_secs(DEFAULT_CONNECT_TIMEOUT_SECS),
        )
        .map_err(|e| ConnectionError::Network(format!("Failed to connect: {}", e)))?;

        stream
            .set_read_timeout(Some(Duration::from_millis(DEFAULT_TIMEOUT_MS)))
            .map_err(|e| ConnectionError::Network(format!("Failed to set read timeout: {}", e)))?;

        stream
            .set_nodelay(true)
            .map_err(|e| ConnectionError::Network(format!("Failed to set TCP_NODELAY: {}", e)))?;

        Ok(Self { stream })
    }

    /// Read data from the stream
    pub fn read(&mut self, buf: &mut [u8]) -> Result<usize, ConnectionError> {
        self.stream
            .read(buf)
            .map_err(|e| ConnectionError::Network(format!("Failed to read: {}", e)))
    }

    /// Write data to the stream
    pub fn write(&mut self, buf: &[u8]) -> Result<usize, ConnectionError> {
        self.stream
            .write(buf)
            .map_err(|e| ConnectionError::Network(format!("Failed to write: {}", e)))
    }

    /// Flush the write buffer
    pub fn flush(&mut self) -> Result<(), ConnectionError> {
        self.stream
            .flush()
            .map_err(|e| ConnectionError::Network(format!("Failed to flush: {}", e)))
    }

    /// Get the peer address
    pub fn peer_addr(&self) -> Result<SocketAddr, ConnectionError> {
        self.stream
            .peer_addr()
            .map_err(|e| ConnectionError::Network(format!("Failed to get peer address: {}", e)))
    }

    /// Get the local address
    pub fn local_addr(&self) -> Result<SocketAddr, ConnectionError> {
        self.stream
            .local_addr()
            .map_err(|e| ConnectionError::Network(format!("Failed to get local address: {}", e)))
    }

    /// Shutdown the connection
    pub fn shutdown(&self) -> Result<(), ConnectionError> {
        self.stream
            .shutdown(std::net::Shutdown::Both)
            .map_err(|e| ConnectionError::Network(format!("Failed to shutdown: {}", e)))
    }
}
