import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('poleNordApi', {
  saveGame: (state: unknown) => ipcRenderer.invoke('save:write', state),
  loadGame: () => ipcRenderer.invoke('save:read'),
  deleteGame: () => ipcRenderer.invoke('save:delete'),
  saveSettings: (settings: unknown) => ipcRenderer.invoke('settings:write', settings),
  loadSettings: () => ipcRenderer.invoke('settings:read'),
  quitApp: () => ipcRenderer.invoke('app:quit'),
  getGeminiKey: () => ipcRenderer.invoke('ai:getKey'),
});
