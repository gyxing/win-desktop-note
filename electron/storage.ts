import { app } from 'electron';
import fs from 'node:fs/promises';
import path from 'node:path';
import { APP_STATE_SCHEMA_VERSION, createDefaultState, defaultSettings } from '../src/shared/default-state';
import type { AppState, Note } from '../src/shared/types';

const STATE_FILE_NAME = 'win-note-state.json';

/** 获取当前用户的数据文件路径。 */
function getStateFilePath() {
  return path.join(app.getPath('userData'), STATE_FILE_NAME);
}

/** 校验贴纸结构，避免损坏的本地 JSON 影响应用启动。 */
function isNote(value: unknown): value is Note {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const note = value as Partial<Note>;
  return (
    typeof note.id === 'string' &&
    typeof note.text === 'string' &&
    typeof note.x === 'number' &&
    typeof note.y === 'number' &&
    typeof note.zIndex === 'number' &&
    typeof note.pinned === 'boolean' &&
    typeof note.color === 'string' &&
    typeof note.createdAt === 'number' &&
    typeof note.updatedAt === 'number'
  );
}

/** 合并默认设置并清洗用户数据，保证读取结果始终可用。 */
function normalizeState(value: unknown): AppState {
  if (!value || typeof value !== 'object') {
    return createDefaultState();
  }

  const raw = value as Partial<AppState>;
  const notes = Array.isArray(raw.notes) ? raw.notes.filter(isNote) : [];
  const schemaVersion = typeof raw.schemaVersion === 'number' ? raw.schemaVersion : 1;
  const settings = {
    ...defaultSettings,
    ...(raw.settings && typeof raw.settings === 'object' ? raw.settings : {})
  };

  return {
    schemaVersion: APP_STATE_SCHEMA_VERSION,
    notes,
    settings: {
      maxVisibleNotes: migrateMaxVisibleNotes(settings.maxVisibleNotes, schemaVersion),
      maxLinesPerNote: clampNumber(settings.maxLinesPerNote, 1, 20, defaultSettings.maxLinesPerNote),
      showPinnedOnly: Boolean(settings.showPinnedOnly),
      opacity: clampNumber(settings.opacity, 0.35, 1, defaultSettings.opacity),
      fontSize: clampNumber(settings.fontSize, 12, 28, defaultSettings.fontSize)
    }
  };
}

function clampNumber(value: unknown, min: number, max: number, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

function migrateMaxVisibleNotes(value: unknown, schemaVersion: number) {
  if (schemaVersion < 2 && value === 3) {
    return defaultSettings.maxVisibleNotes;
  }

  return clampNumber(value, 1, 20, defaultSettings.maxVisibleNotes);
}

/** 读取本地状态，失败时回退到默认贴纸。 */
export async function loadState(): Promise<AppState> {
  try {
    const content = await fs.readFile(getStateFilePath(), 'utf8');
    return normalizeState(JSON.parse(content));
  } catch {
    return createDefaultState();
  }
}

/** 保存完整应用状态到本地 JSON 文件。 */
export async function saveState(state: AppState): Promise<void> {
  const filePath = getStateFilePath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(normalizeState(state), null, 2), 'utf8');
}
