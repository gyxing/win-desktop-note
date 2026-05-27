import { ipcMain } from 'electron';
import { loadState, saveState } from './storage';

/**
 * 注册状态读写 IPC。
 * 渲染进程只能通过这些受控通道访问本地数据，不能直接读写文件系统。
 */
export function registerStateIpc() {
  ipcMain.handle('state:load', () => loadState());
  ipcMain.handle('state:save', async (_event, state) => {
    await saveState(state);
  });
}
