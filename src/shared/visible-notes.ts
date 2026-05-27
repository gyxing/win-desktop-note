import type { Note, Settings } from './types';

/**
 * 根据用户设置计算桌面可见贴纸和收纳区贴纸。
 */
export function computeVisibleNotes(
  notes: Note[],
  settings: Pick<Settings, 'maxVisibleNotes' | 'showPinnedOnly'>
) {
  const candidates = settings.showPinnedOnly ? notes.filter((note) => note.pinned) : notes;
  const sorted = [...candidates].sort((a, b) => {
    if (a.pinned !== b.pinned) {
      return a.pinned ? -1 : 1;
    }

    return b.updatedAt - a.updatedAt;
  });

  return {
    visible: sorted.slice(0, settings.maxVisibleNotes),
    hidden: sorted.slice(settings.maxVisibleNotes)
  };
}
