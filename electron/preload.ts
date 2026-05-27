import { contextBridge, ipcRenderer } from 'electron';
import type { AppState } from '../src/shared/types';

// 只暴露最小 API，避免渲染进程获得完整 Node 或 Electron 权限。
contextBridge.exposeInMainWorld('winNote', {
  loadState: () => ipcRenderer.invoke('state:load') as Promise<AppState>,
  saveState: (state: AppState) => ipcRenderer.invoke('state:save', state) as Promise<void>
});
