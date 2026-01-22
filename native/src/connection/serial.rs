//! Serial port connection implementation

use super::ConnectionError;
use serialport::{DataBits, FlowControl, Parity, SerialPort, StopBits};
use std::io::{Read, Write};
use std::time::Duration;

/// Default read timeout in milliseconds
const DEFAULT_TIMEOUT_MS: u64 = 100;

/// Serial connection wrapper
pub struct SerialConnection {
    port: Box<dyn SerialPort>,
}

impl SerialConnection {
    /// Create a new serial connection
    pub fn new(port_name: &str, baud_rate: u32) -> Result<Self, ConnectionError> {
        let port = serialport::new(port_name, baud_rate)
            .timeout(Duration::from_millis(DEFAULT_TIMEOUT_MS))
            .data_bits(DataBits::Eight)
            .parity(Parity::None)
            .stop_bits(StopBits::One)
            .flow_control(FlowControl::None)
            .open()
            .map_err(|e| ConnectionError::Serial(e.to_string()))?;

        Ok(Self { port })
    }

    /// Read bytes from the serial port
    pub fn read(&mut self, buf: &mut [u8]) -> Result<usize, ConnectionError> {
        self.port
            .read(buf)
            .map_err(|e| ConnectionError::Serial(e.to_string()))
    }

    /// Write bytes to the serial port
    pub fn write(&mut self, buf: &[u8]) -> Result<usize, ConnectionError> {
        self.port
            .write(buf)
            .map_err(|e| ConnectionError::Serial(e.to_string()))
    }

    /// Flush the write buffer
    pub fn flush(&mut self) -> Result<(), ConnectionError> {
        self.port
            .flush()
            .map_err(|e| ConnectionError::Serial(e.to_string()))
    }

    /// Get the port name
    pub fn name(&self) -> Option<String> {
        self.port.name()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_serial_error_display() {
        let err = ConnectionError::Serial("test error".to_string());
        assert!(err.to_string().contains("Serial port error"));
    }
}
