/**
 * Vehicle connection and command service
 * Handles MAVLink communication with vehicles
 */

import { BrowserWindow } from 'electron';
import { MissionStatus } from '@shared/types';
import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';
import {
  ConnectionConfig,
  ConnectionStatus,
  Vehicle,
  VehicleType,
  VehicleTelemetry,
  Mission,
  MissionItem,
  MAVCmd,
  MAVFrame,
  GPSFixType,
  MAVState,
} from '@shared/types';
import {
  IPC_VEHICLE,
  IPC_TELEMETRY,
  IPC_MISSION,
  IPC_MESSAGE,
  IPC_COMMAND,
} from '@shared/ipc-channels';
import {
  MAVLINK_SYSTEM_ID_GCS,
  MAVLINK_COMPONENT_ID_GCS,
  MAVLINK_HEARTBEAT_INTERVAL_MS,
  MAVLINK_CONNECTION_TIMEOUT_MS,
} from '@shared/constants';

interface VehicleConnection {
  id: string;
  config: ConnectionConfig;
  status: ConnectionStatus;
  systemId: number;
  componentId: number;
  lastHeartbeat: number;
  heartbeatTimer?: NodeJS.Timeout;
  timeoutTimer?: NodeJS.Timeout;
}

class VehicleService extends EventEmitter {
  private connections: Map<string, VehicleConnection> = new Map();
  private telemetry: Map<string, VehicleTelemetry> = new Map();

  async initialize(): Promise<void> {
    // Initialize native MAVLink module when available
    console.log('Vehicle service initialized');
  }

  async connect(config: ConnectionConfig, vehicleId?: string): Promise<{ vehicleId: string }> {
    const id = vehicleId || uuidv4();

    const connection: VehicleConnection = {
      id,
      config,
      status: ConnectionStatus.CONNECTING,
      systemId: 1, // Default, will be updated from heartbeat
      componentId: 1,
      lastHeartbeat: Date.now(),
    };

    this.connections.set(id, connection);
    this.broadcastToRenderer(IPC_VEHICLE.CONNECTED, { vehicleId: id });

    // Start heartbeat monitoring
    this.startHeartbeatMonitoring(id);

    // Initialize mock telemetry for development
    this.startMockTelemetry(id);

    connection.status = ConnectionStatus.CONNECTED;

    return { vehicleId: id };
  }

  async disconnect(vehicleId: string): Promise<void> {
    const connection = this.connections.get(vehicleId);
    if (!connection) {
      throw new Error(`Vehicle ${vehicleId} not found`);
    }

    // Clear timers
    if (connection.heartbeatTimer) {
      clearInterval(connection.heartbeatTimer);
    }
    if (connection.timeoutTimer) {
      clearTimeout(connection.timeoutTimer);
    }

    // Remove connection
    this.connections.delete(vehicleId);
    this.telemetry.delete(vehicleId);

    this.broadcastToRenderer(IPC_VEHICLE.DISCONNECTED, { vehicleId });
  }

  getConnections(): VehicleConnection[] {
    return Array.from(this.connections.values());
  }

  async scanSerialPorts(): Promise<string[]> {
    // TODO: Implement serial port scanning via native module
    return ['/dev/ttyUSB0', '/dev/ttyACM0', 'COM3', 'COM4'];
  }

  // Command methods
  async arm(vehicleId: string): Promise<void> {
    this.validateConnection(vehicleId);
    // TODO: Send MAV_CMD_COMPONENT_ARM_DISARM via native module
    this.broadcastToRenderer(IPC_COMMAND.ACK, {
      vehicleId,
      command: MAVCmd.COMPONENT_ARM_DISARM,
      result: 0,
    });
  }

  async disarm(vehicleId: string): Promise<void> {
    this.validateConnection(vehicleId);
    // TODO: Send MAV_CMD_COMPONENT_ARM_DISARM via native module
    this.broadcastToRenderer(IPC_COMMAND.ACK, {
      vehicleId,
      command: MAVCmd.COMPONENT_ARM_DISARM,
      result: 0,
    });
  }

  async takeoff(vehicleId: string, altitude: number): Promise<void> {
    this.validateConnection(vehicleId);
    // TODO: Send MAV_CMD_NAV_TAKEOFF via native module
    console.log(`Takeoff to ${altitude}m requested for vehicle ${vehicleId}`);
  }

  async land(vehicleId: string): Promise<void> {
    this.validateConnection(vehicleId);
    // TODO: Send MAV_CMD_NAV_LAND via native module
    console.log(`Land requested for vehicle ${vehicleId}`);
  }

  async rtl(vehicleId: string): Promise<void> {
    this.validateConnection(vehicleId);
    // TODO: Send MAV_CMD_NAV_RETURN_TO_LAUNCH via native module
    console.log(`RTL requested for vehicle ${vehicleId}`);
  }

  async setMode(vehicleId: string, mode: number): Promise<void> {
    this.validateConnection(vehicleId);
    // TODO: Send SET_MODE via native module
    console.log(`Set mode ${mode} requested for vehicle ${vehicleId}`);
  }

  async reposition(
    vehicleId: string,
    latitude: number,
    longitude: number,
    altitude: number
  ): Promise<void> {
    this.validateConnection(vehicleId);
    // TODO: Send MAV_CMD_DO_REPOSITION via native module
    console.log(`Reposition to ${latitude}, ${longitude}, ${altitude}m for vehicle ${vehicleId}`);
  }

  // Mission methods
  async uploadMission(vehicleId: string, mission: Mission): Promise<void> {
    this.validateConnection(vehicleId);
    // TODO: Implement mission upload protocol via native module
    console.log(`Uploading mission with ${mission.items.length} items to vehicle ${vehicleId}`);

    // Simulate progress
    for (let i = 0; i <= mission.items.length; i++) {
      this.broadcastToRenderer(IPC_MISSION.UPLOAD_PROGRESS, {
        vehicleId,
        current: i,
        total: mission.items.length,
      });
      await new Promise((resolve) => setTimeout(resolve, 50));
    }

    this.broadcastToRenderer(IPC_MISSION.UPLOAD_COMPLETE, { vehicleId });
  }

  async downloadMission(vehicleId: string): Promise<Mission> {
    this.validateConnection(vehicleId);
    // TODO: Implement mission download protocol via native module
    console.log(`Downloading mission from vehicle ${vehicleId}`);

    // Return mock mission for development
    return {
      id: uuidv4(),
      name: 'Downloaded Mission',
      items: [],
      rallyPoints: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      status: MissionStatus.DRAFT,
    };
  }

  async clearMission(vehicleId: string): Promise<void> {
    this.validateConnection(vehicleId);
    // TODO: Send MISSION_CLEAR_ALL via native module
    console.log(`Clearing mission on vehicle ${vehicleId}`);
  }

  async setCurrentMissionItem(vehicleId: string, seq: number): Promise<void> {
    this.validateConnection(vehicleId);
    // TODO: Send MISSION_SET_CURRENT via native module
    console.log(`Setting current mission item to ${seq} on vehicle ${vehicleId}`);
  }

  // Parameter methods
  async requestParameterList(vehicleId: string): Promise<void> {
    this.validateConnection(vehicleId);
    // TODO: Send PARAM_REQUEST_LIST via native module
    console.log(`Requesting parameter list from vehicle ${vehicleId}`);
  }

  async requestParameterRead(vehicleId: string, name: string): Promise<void> {
    this.validateConnection(vehicleId);
    // TODO: Send PARAM_REQUEST_READ via native module
    console.log(`Requesting parameter ${name} from vehicle ${vehicleId}`);
  }

  async setParameter(vehicleId: string, name: string, value: number): Promise<void> {
    this.validateConnection(vehicleId);
    // TODO: Send PARAM_SET via native module
    console.log(`Setting parameter ${name} to ${value} on vehicle ${vehicleId}`);
  }

  // Private methods
  private validateConnection(vehicleId: string): void {
    const connection = this.connections.get(vehicleId);
    if (!connection) {
      throw new Error(`Vehicle ${vehicleId} not found`);
    }
    if (connection.status !== ConnectionStatus.CONNECTED) {
      throw new Error(`Vehicle ${vehicleId} is not connected`);
    }
  }

  private startHeartbeatMonitoring(vehicleId: string): void {
    const connection = this.connections.get(vehicleId);
    if (!connection) return;

    // Send GCS heartbeat periodically
    connection.heartbeatTimer = setInterval(() => {
      // TODO: Send heartbeat via native module
      this.broadcastToRenderer(IPC_VEHICLE.HEARTBEAT, { vehicleId });
    }, MAVLINK_HEARTBEAT_INTERVAL_MS);
  }

  private startMockTelemetry(vehicleId: string): void {
    // Mock telemetry for development until native module is integrated
    let heading = 0;
    const baseLatitude = 37.7749;
    const baseLongitude = -122.4194;

    const interval = setInterval(() => {
      if (!this.connections.has(vehicleId)) {
        clearInterval(interval);
        return;
      }

      heading = (heading + 1) % 360;
      const telemetry: VehicleTelemetry = {
        timestamp: Date.now(),
        position: {
          lat: baseLatitude + Math.sin(heading * (Math.PI / 180)) * 0.001,
          lon: baseLongitude + Math.cos(heading * (Math.PI / 180)) * 0.001,
          altMSL: 100 + Math.sin(heading * (Math.PI / 180)) * 10,
          altAGL: 50 + Math.sin(heading * (Math.PI / 180)) * 10,
        },
        attitude: {
          roll: Math.sin(heading * (Math.PI / 180)) * 5,
          pitch: Math.cos(heading * (Math.PI / 180)) * 3,
          yaw: heading,
        },
        velocity: {
          groundspeed: 5 + Math.random() * 2,
          airspeed: 6 + Math.random() * 2,
          climbRate: Math.sin(heading * (Math.PI / 180)) * 0.5,
        },
        battery: {
          voltage: 22.2 - (heading / 360) * 0.5,
          current: 10 + Math.random() * 5,
          remaining: 85 - (heading / 360) * 5,
        },
        gps: {
          fixType: GPSFixType.FIX_3D,
          satellites: 12,
          hdop: 0.9,
        },
        flightMode: 'LOITER',
        armed: true,
        systemStatus: MAVState.ACTIVE,
      };

      this.telemetry.set(vehicleId, telemetry);
      this.broadcastToRenderer(IPC_TELEMETRY.UPDATE, { vehicleId, telemetry });
    }, 100);
  }

  private broadcastToRenderer(channel: string, data: unknown): void {
    const windows = BrowserWindow.getAllWindows();
    windows.forEach((window) => {
      if (!window.isDestroyed()) {
        window.webContents.send(channel, data);
      }
    });
  }
}

export const vehicleService = new VehicleService();
