/**
 * IPC handler registration
 */

import { ipcMain, BrowserWindow, dialog, app } from 'electron';
import {
  IPC_VEHICLE,
  IPC_COMMAND,
  IPC_MISSION,
  IPC_PARAMETER,
  IPC_SETTINGS,
  IPC_WINDOW,
  IPC_DIALOG,
  IPC_DATABASE,
} from '@shared/ipc-channels';
import { vehicleService } from '../services/vehicle-service';
import { missionService } from '../services/mission-service';
import { settingsService } from '../services/settings-service';

export function registerIpcHandlers(): void {
  // Window controls
  registerWindowHandlers();

  // Dialog handlers
  registerDialogHandlers();

  // Vehicle connection handlers
  registerVehicleHandlers();

  // Command handlers
  registerCommandHandlers();

  // Mission handlers
  registerMissionHandlers();

  // Parameter handlers
  registerParameterHandlers();

  // Settings handlers
  registerSettingsHandlers();

  // Database handlers
  registerDatabaseHandlers();
}

function registerWindowHandlers(): void {
  ipcMain.on(IPC_WINDOW.MINIMIZE, (event) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    window?.minimize();
  });

  ipcMain.on(IPC_WINDOW.MAXIMIZE, (event) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    if (window?.isMaximized()) {
      window.unmaximize();
    } else {
      window?.maximize();
    }
  });

  ipcMain.on(IPC_WINDOW.CLOSE, (event) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    window?.close();
  });

  ipcMain.on(IPC_WINDOW.TOGGLE_FULLSCREEN, (event) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    window?.setFullScreen(!window.isFullScreen());
  });

  ipcMain.on(IPC_WINDOW.TOGGLE_DEV_TOOLS, (event) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    window?.webContents.toggleDevTools();
  });
}

function registerDialogHandlers(): void {
  ipcMain.handle(IPC_DIALOG.OPEN_FILE, async (_event, options) => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      ...options,
    });
    return result;
  });

  ipcMain.handle(IPC_DIALOG.SAVE_FILE, async (_event, options) => {
    const result = await dialog.showSaveDialog(options);
    return result;
  });

  ipcMain.handle(IPC_DIALOG.SELECT_DIRECTORY, async (_event, options) => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory'],
      ...options,
    });
    return result;
  });
}

function registerVehicleHandlers(): void {
  ipcMain.handle(IPC_VEHICLE.CONNECT, async (_event, payload) => {
    return vehicleService.connect(payload.config, payload.vehicleId);
  });

  ipcMain.handle(IPC_VEHICLE.DISCONNECT, async (_event, vehicleId: string) => {
    return vehicleService.disconnect(vehicleId);
  });

  ipcMain.handle(IPC_VEHICLE.GET_CONNECTIONS, async () => {
    return vehicleService.getConnections();
  });

  ipcMain.handle(IPC_VEHICLE.SCAN_SERIAL_PORTS, async () => {
    return vehicleService.scanSerialPorts();
  });
}

function registerCommandHandlers(): void {
  ipcMain.handle(IPC_COMMAND.ARM, async (_event, payload) => {
    return vehicleService.arm(payload.vehicleId);
  });

  ipcMain.handle(IPC_COMMAND.DISARM, async (_event, payload) => {
    return vehicleService.disarm(payload.vehicleId);
  });

  ipcMain.handle(IPC_COMMAND.TAKEOFF, async (_event, payload) => {
    return vehicleService.takeoff(payload.vehicleId, payload.altitude);
  });

  ipcMain.handle(IPC_COMMAND.LAND, async (_event, payload) => {
    return vehicleService.land(payload.vehicleId);
  });

  ipcMain.handle(IPC_COMMAND.RTL, async (_event, payload) => {
    return vehicleService.rtl(payload.vehicleId);
  });

  ipcMain.handle(IPC_COMMAND.SET_MODE, async (_event, payload) => {
    return vehicleService.setMode(payload.vehicleId, payload.mode);
  });

  ipcMain.handle(IPC_COMMAND.REPOSITION, async (_event, payload) => {
    return vehicleService.reposition(
      payload.vehicleId,
      payload.latitude,
      payload.longitude,
      payload.altitude
    );
  });
}

function registerMissionHandlers(): void {
  ipcMain.handle(IPC_MISSION.UPLOAD, async (_event, payload) => {
    return vehicleService.uploadMission(payload.vehicleId, payload.mission);
  });

  ipcMain.handle(IPC_MISSION.DOWNLOAD, async (_event, payload) => {
    return vehicleService.downloadMission(payload.vehicleId);
  });

  ipcMain.handle(IPC_MISSION.CLEAR, async (_event, payload) => {
    return vehicleService.clearMission(payload.vehicleId);
  });

  ipcMain.handle(IPC_MISSION.SET_CURRENT, async (_event, payload) => {
    return vehicleService.setCurrentMissionItem(payload.vehicleId, payload.seq);
  });

  // Local mission storage
  ipcMain.handle(IPC_MISSION.SAVE, async (_event, mission) => {
    return missionService.save(mission);
  });

  ipcMain.handle(IPC_MISSION.LOAD, async (_event, missionId: string) => {
    return missionService.load(missionId);
  });

  ipcMain.handle(IPC_MISSION.DELETE, async (_event, missionId: string) => {
    return missionService.delete(missionId);
  });

  ipcMain.handle(IPC_MISSION.LIST, async () => {
    return missionService.list();
  });
}

function registerParameterHandlers(): void {
  ipcMain.handle(IPC_PARAMETER.REQUEST_LIST, async (_event, vehicleId: string) => {
    return vehicleService.requestParameterList(vehicleId);
  });

  ipcMain.handle(IPC_PARAMETER.REQUEST_READ, async (_event, payload) => {
    return vehicleService.requestParameterRead(payload.vehicleId, payload.name);
  });

  ipcMain.handle(IPC_PARAMETER.SET, async (_event, payload) => {
    return vehicleService.setParameter(payload.vehicleId, payload.name, payload.value);
  });
}

function registerSettingsHandlers(): void {
  ipcMain.handle(IPC_SETTINGS.GET, async () => {
    return settingsService.get();
  });

  ipcMain.handle(IPC_SETTINGS.SET, async (_event, settings) => {
    return settingsService.set(settings);
  });

  ipcMain.handle(IPC_SETTINGS.RESET, async () => {
    return settingsService.reset();
  });
}

function registerDatabaseHandlers(): void {
  // Vehicle database operations
  ipcMain.handle(IPC_DATABASE.VEHICLE_LIST, async () => {
    // TODO: Implement database operations
    return [];
  });

  ipcMain.handle(IPC_DATABASE.MISSION_LIST, async () => {
    return missionService.list();
  });

  ipcMain.handle(IPC_DATABASE.FLIGHT_LOG_LIST, async () => {
    // TODO: Implement flight log listing
    return [];
  });
}
