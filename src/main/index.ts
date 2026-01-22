/**
 * Electron main process entry point
 * Airlogix Ground Control
 */

import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { createMainWindow } from './windows/main-window';
import { registerIpcHandlers } from './ipc';
import { initializeServices } from './services';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
  app.quit();
}

// Keep a global reference of the window object
let mainWindow: BrowserWindow | null = null;

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

async function createWindow(): Promise<void> {
  mainWindow = await createMainWindow(isDev);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Application lifecycle
app.whenReady().then(async () => {
  // Initialize services before creating window
  await initializeServices();

  // Register IPC handlers
  registerIpcHandlers();

  // Create the main window
  await createWindow();

  app.on('activate', async () => {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) {
      await createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled rejection at:', promise, 'reason:', reason);
});

// Security: Disable navigation to external URLs
app.on('web-contents-created', (_event, contents) => {
  contents.on('will-navigate', (event, navigationUrl) => {
    const parsedUrl = new URL(navigationUrl);

    if (parsedUrl.origin !== 'http://localhost:5173' && !isDev) {
      event.preventDefault();
    }
  });
});

export { mainWindow };
