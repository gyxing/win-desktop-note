import { useCallback, useEffect, useRef, useState } from 'react';
import { createDefaultState } from '@/shared/default-state';
import type { AppState, Note, Settings } from '@/shared/types';

const SAVE_DELAY = 250;
const NOTE_COLORS = ['#fff7d6', '#f6f1e7', '#eef3ee', '#f3f0fb', '#f2f4f7'];

type UpdateNoteInput = Partial<Omit<Note, 'id' | 'createdAt'>> & {
  id: string;
};

export type StoreModel = {
  ready: boolean;
  state: AppState;
  addNote: () => void;
  updateNote: (input: UpdateNoteInput) => void;
  deleteNote: (id: string) => void;
  bringNoteToFront: (id: string) => void;
  updateSettings: (settings: Partial<Settings>) => void;
};

/**
 * Umi model：集中管理贴纸、显示设置以及本地持久化。
 * 页面和组件通过 useModel('store') 读取这里暴露的状态与操作。
 */
export default function useStore(): StoreModel {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<AppState>(() => createDefaultState());
  const saveTimer = useRef<number | undefined>(undefined);
  const didLoad = useRef(false);

  useEffect(() => {
    const api = window.winNote;

    if (!api?.loadState) {
      didLoad.current = true;
      setReady(true);
      return;
    }

    api
      .loadState()
      .then((loadedState) => {
        didLoad.current = true;
        setState(loadedState);
        setReady(true);
      })
      .catch(() => {
        didLoad.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (!didLoad.current) {
      return;
    }

    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      void window.winNote.saveState(state);
    }, SAVE_DELAY);

    return () => {
      window.clearTimeout(saveTimer.current);
    };
  }, [state]);

  const updateState = useCallback((updater: (current: AppState) => AppState) => {
    setState((current) => updater(current));
  }, []);

  const addNote = useCallback(() => {
    updateState((current) => {
      const now = Date.now();
      const index = current.notes.length;

      return {
        ...current,
        notes: [
          ...current.notes,
          {
            id: crypto.randomUUID(),
            text: '新的贴纸',
            x: 28 + (index % 4) * 18,
            y: 28 + (index % 5) * 18,
            zIndex: Math.max(0, ...current.notes.map((note) => note.zIndex)) + 1,
            pinned: false,
            color: NOTE_COLORS[index % NOTE_COLORS.length],
            createdAt: now,
            updatedAt: now
          }
        ]
      };
    });
  }, [updateState]);

  const updateNote = useCallback(
    (input: UpdateNoteInput) => {
      updateState((current) => ({
        ...current,
        notes: current.notes.map((note) =>
          note.id === input.id
            ? {
                ...note,
                ...input,
                updatedAt: input.updatedAt ?? Date.now()
              }
            : note
        )
      }));
    },
    [updateState]
  );

  const deleteNote = useCallback(
    (id: string) => {
      updateState((current) => ({
        ...current,
        notes: current.notes.filter((note) => note.id !== id)
      }));
    },
    [updateState]
  );

  const bringNoteToFront = useCallback(
    (id: string) => {
      updateState((current) => ({
        ...current,
        notes: current.notes.map((note) =>
          note.id === id
            ? {
                ...note,
                zIndex: Math.max(0, ...current.notes.map((item) => item.zIndex)) + 1,
                updatedAt: Date.now()
              }
            : note
        )
      }));
    },
    [updateState]
  );

  const updateSettings = useCallback(
    (settings: Partial<Settings>) => {
      updateState((current) => ({
        ...current,
        settings: normalizeSettings({
          ...current.settings,
          ...settings
        })
      }));
    },
    [updateState]
  );

  return {
    ready,
    state,
    addNote,
    updateNote,
    deleteNote,
    bringNoteToFront,
    updateSettings
  };
}

function normalizeSettings(settings: Settings): Settings {
  return {
    maxVisibleNotes: clampNumber(settings.maxVisibleNotes, 1, 20),
    maxLinesPerNote: clampNumber(settings.maxLinesPerNote, 1, 20),
    showPinnedOnly: settings.showPinnedOnly,
    opacity: clampNumber(settings.opacity, 0.35, 1),
    fontSize: clampNumber(settings.fontSize, 12, 28)
  };
}

function clampNumber(value: number, min: number, max: number) {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
}
