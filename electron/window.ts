import { BrowserWindow, screen } from 'electron';
import path from 'node:path';

const WINDOW_WIDTH = 560;
const WINDOW_HEIGHT = 420;
const WINDOW_MARGIN = 20;

/**
 * 创建桌面贴纸窗口。
 * 窗口不置顶，用户打开其他软件时会被自然遮挡，减少干扰。
 */
export function createMainWindow() {
  const workArea = screen.getPrimaryDisplay().workArea;
  const window = new BrowserWindow({
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT,
    x: workArea.x + workArea.width - WINDOW_WIDTH - WINDOW_MARGIN,
    y: workArea.y + workArea.height - WINDOW_HEIGHT - WINDOW_MARGIN,
    frame: false,
    transparent: true,
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: false,
    hasShadow: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // 贴纸窗口不需要系统菜单栏，保持像桌面小组件一样轻。
  window.setMenuBarVisibility(false);

  if (process.env.DEV_SERVER_URL) {
    window.loadURL(process.env.DEV_SERVER_URL);
  } else {
    window.loadFile(path.join(__dirname, '../../dist/index.html'));
  }

  return window;
}
