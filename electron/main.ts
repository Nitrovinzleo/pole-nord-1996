import path from 'node:path';
import { app, BrowserWindow, ipcMain } from 'electron';
import {
  deleteGameData,
  loadGameData,
  loadSettingsData,
  saveGameData,
  saveSettingsData,
} from './saveStore';

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1024,
    height: 820,
    minWidth: 800,
    minHeight: 680,
    backgroundColor: '#0e1018',
    title: "PÔLE NORD 1996 : L'Usine Éteinte",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  ipcMain.handle('save:write', (_e, state) => saveGameData(state));
  ipcMain.handle('save:read', () => loadGameData());
  ipcMain.handle('save:delete', () => deleteGameData());
  ipcMain.handle('settings:write', (_e, settings) => saveSettingsData(settings));
  ipcMain.handle('settings:read', () => loadSettingsData());
  ipcMain.handle('app:quit', () => {
    app.quit();
    return true;
  });
  ipcMain.handle('ai:getKey', () => process.env.GEMINI_API_KEY || '');

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
