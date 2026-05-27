import type { WinNoteApi } from '@/shared/types';

declare global {
  interface Window {
    /** Electron preload 暴露给前端的安全 API。 */
    winNote: WinNoteApi;
  }
}

export {};
