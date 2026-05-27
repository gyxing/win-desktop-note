import { app, BrowserWindow } from 'electron';
import { registerStateIpc } from './ipc';
import { createMainWindow } from './window';

let mainWindow: BrowserWindow | null = null;

app.setName('WinNote');

// 应用准备完成后再注册 IPC 和创建窗口，避免主进程 API 尚未可用。
app.whenReady().then(() => {
  registerStateIpc();
  mainWindow = createMainWindow();

  // macOS 兼容逻辑保留，方便后续跨平台扩展。
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createMainWindow();
    }
  });
});

// Windows 下关闭最后一个窗口时退出应用。
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

/** 获取主窗口实例，后续需要托盘或全局快捷键时可复用。 */
export function getMainWindow() {
  return mainWindow;
}
