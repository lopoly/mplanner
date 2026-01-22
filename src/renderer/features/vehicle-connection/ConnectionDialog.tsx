/**
 * Vehicle connection dialog
 */

import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Wifi, Usb, Globe, RefreshCw } from 'lucide-react';
import { useVehicleStore } from '../../stores/vehicle-store';
import { useUIStore } from '../../stores/ui-store';
import { Button } from '../../components/common/Button';
import { ConnectionProtocol, ConnectionConfig, VehicleType, ConnectionStatus } from '@shared/types';
import { DEFAULT_SERIAL_BAUD_RATE, DEFAULT_UDP_PORT, DEFAULT_TCP_PORT } from '@shared/constants';
import { cn } from '../../lib/utils';

type ConnectionType = 'serial' | 'udp' | 'tcp';

export function ConnectionDialog() {
  const { dialogs, closeDialog, settings } = useUIStore();
  const { vehicles, isConnecting, connectionError, addVehicle, setConnecting, setConnectionError } =
    useVehicleStore();

  const [connectionType, setConnectionType] = useState<ConnectionType>('udp');
  const [serialPort, setSerialPort] = useState('');
  const [baudRate, setBaudRate] = useState(DEFAULT_SERIAL_BAUD_RATE);
  const [host, setHost] = useState('127.0.0.1');
  const [port, setPort] = useState(DEFAULT_UDP_PORT);
  const [availablePorts, setAvailablePorts] = useState<string[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  // Scan for serial ports
  const scanPorts = async () => {
    setIsScanning(true);
    try {
      const ports = await window.electronAPI?.vehicle.scanSerialPorts();
      setAvailablePorts(ports || []);
      if (ports && ports.length > 0 && !serialPort) {
        setSerialPort(ports[0]);
      }
    } catch (error) {
      console.error('Failed to scan ports:', error);
    } finally {
      setIsScanning(false);
    }
  };

  useEffect(() => {
    if (dialogs.connection) {
      scanPorts();
    }
  }, [dialogs.connection]);

  const handleConnect = async () => {
    setConnecting(true);
    setConnectionError(null);

    try {
      let config: ConnectionConfig;

      switch (connectionType) {
        case 'serial':
          config = {
            protocol: ConnectionProtocol.SERIAL,
            port: serialPort,
            baudRate,
          };
          break;
        case 'udp':
          config = {
            protocol: ConnectionProtocol.UDP,
            host,
            port,
          };
          break;
        case 'tcp':
          config = {
            protocol: ConnectionProtocol.TCP,
            host,
            port,
          };
          break;
      }

      const result = await window.electronAPI?.vehicle.connect(config);

      if (result?.vehicleId) {
        // Add vehicle to store with default values
        addVehicle({
          id: result.vehicleId,
          name: `Vehicle ${vehicles.size + 1}`,
          type: VehicleType.COPTER,
          firmwareVersion: '',
          systemId: 1,
          componentId: 1,
          connectionUri: `${connectionType}://${connectionType === 'serial' ? serialPort : host}:${connectionType === 'serial' ? baudRate : port}`,
          status: ConnectionStatus.CONNECTED,
          lastSeen: new Date(),
          parameters: new Map(),
          capabilities: {
            hasGimbal: false,
            hasCamera: false,
            hasRangefinder: false,
            hasOpticalFlow: false,
            hasTerrainData: false,
            supportsRemoteId: false,
          },
        });

        closeDialog('connection');
      }
    } catch (error) {
      setConnectionError(error instanceof Error ? error.message : 'Connection failed');
    } finally {
      setConnecting(false);
    }
  };

  const isOpen = dialogs.connection;

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && closeDialog('connection')}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-surface-elevated border border-surface-overlay rounded-lg shadow-xl w-full max-w-md z-50">
          <div className="p-6">
            <Dialog.Title className="text-lg font-semibold text-gray-100 mb-4">
              Connect to Vehicle
            </Dialog.Title>

            {/* Connection type tabs */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => {
                  setConnectionType('serial');
                  scanPorts();
                }}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-colors',
                  connectionType === 'serial'
                    ? 'bg-primary-600 text-white'
                    : 'bg-surface text-gray-400 hover:bg-surface-overlay'
                )}
              >
                <Usb className="w-4 h-4" />
                Serial
              </button>
              <button
                onClick={() => setConnectionType('udp')}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-colors',
                  connectionType === 'udp'
                    ? 'bg-primary-600 text-white'
                    : 'bg-surface text-gray-400 hover:bg-surface-overlay'
                )}
              >
                <Wifi className="w-4 h-4" />
                UDP
              </button>
              <button
                onClick={() => setConnectionType('tcp')}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-colors',
                  connectionType === 'tcp'
                    ? 'bg-primary-600 text-white'
                    : 'bg-surface text-gray-400 hover:bg-surface-overlay'
                )}
              >
                <Globe className="w-4 h-4" />
                TCP
              </button>
            </div>

            {/* Connection settings */}
            <div className="space-y-4">
              {connectionType === 'serial' && (
                <>
                  <div>
                    <label className="input-label">Serial Port</label>
                    <div className="flex gap-2">
                      <select
                        value={serialPort}
                        onChange={(e) => setSerialPort(e.target.value)}
                        className="input flex-1"
                      >
                        {availablePorts.length === 0 ? (
                          <option value="">No ports found</option>
                        ) : (
                          availablePorts.map((port) => (
                            <option key={port} value={port}>
                              {port}
                            </option>
                          ))
                        )}
                      </select>
                      <Button
                        variant="secondary"
                        onClick={scanPorts}
                        disabled={isScanning}
                        className="px-3"
                      >
                        <RefreshCw className={cn('w-4 h-4', isScanning && 'animate-spin')} />
                      </Button>
                    </div>
                  </div>
                  <div>
                    <label className="input-label">Baud Rate</label>
                    <select
                      value={baudRate}
                      onChange={(e) => setBaudRate(parseInt(e.target.value, 10))}
                      className="input"
                    >
                      <option value={9600}>9600</option>
                      <option value={19200}>19200</option>
                      <option value={38400}>38400</option>
                      <option value={57600}>57600</option>
                      <option value={115200}>115200</option>
                      <option value={230400}>230400</option>
                      <option value={460800}>460800</option>
                      <option value={921600}>921600</option>
                    </select>
                  </div>
                </>
              )}

              {(connectionType === 'udp' || connectionType === 'tcp') && (
                <>
                  <div>
                    <label className="input-label">Host</label>
                    <input
                      type="text"
                      value={host}
                      onChange={(e) => setHost(e.target.value)}
                      className="input"
                      placeholder="127.0.0.1"
                    />
                  </div>
                  <div>
                    <label className="input-label">Port</label>
                    <input
                      type="number"
                      value={port}
                      onChange={(e) => setPort(parseInt(e.target.value, 10))}
                      className="input"
                      placeholder={connectionType === 'udp' ? '14550' : '5760'}
                    />
                  </div>
                </>
              )}
            </div>

            {/* Error message */}
            {connectionError && (
              <div className="mt-4 p-3 bg-danger/20 border border-danger/50 rounded-lg text-sm text-danger">
                {connectionError}
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="secondary" onClick={() => closeDialog('connection')}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleConnect}
                isLoading={isConnecting}
                disabled={
                  isConnecting ||
                  (connectionType === 'serial' && !serialPort) ||
                  ((connectionType === 'udp' || connectionType === 'tcp') && (!host || !port))
                }
              >
                Connect
              </Button>
            </div>
          </div>

          <Dialog.Close asChild>
            <button
              className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-200 transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
