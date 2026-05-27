import type { AppState, Settings } from './types';

// 缓存配置的版本号
export const APP_STATE_SCHEMA_VERSION = 2;

export const defaultSettings: Settings = {
  maxVisibleNotes: 12,
  maxLinesPerNote: 3,
  showPinnedOnly: false,
  opacity: 0.92,
  fontSize: 15,
};

/**
 * 创建首次启动时的默认数据，保证没有本地存档时也能直接看到一张贴纸。
 */
export function createDefaultState(): AppState {
  const now = Date.now();

  return {
    schemaVersion: APP_STATE_SCHEMA_VERSION,
    notes: [
      {
        id: 'welcome',
        text: '双击编辑这张贴纸',
        x: 24,
        y: 24,
        zIndex: 1,
        pinned: true,
        color: '#fff7d6',
        createdAt: now,
        updatedAt: now,
      },
    ],
    settings: defaultSettings,
  };
}
