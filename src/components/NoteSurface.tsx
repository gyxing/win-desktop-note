import { useMemo, useState } from 'react';
import { computeVisibleNotes } from '@/shared/visible-notes';
import type { Note } from '@/shared/types';
import type { StoreModel } from '@/models/store';
import { OverflowPanel } from './OverflowPanel';
import { OverflowTag } from './OverflowTag';
import { SettingsPopover } from './SettingsPopover';
import { StickyNote } from './StickyNote';

type NoteSurfaceProps = {
  store: StoreModel;
};

/**
 * 桌面贴纸层：负责把可见贴纸、收纳入口和设置面板组合到同一个透明窗口中。
 */
export function NoteSurface({ store }: NoteSurfaceProps) {
  const [overflowOpen, setOverflowOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeMenuNoteId, setActiveMenuNoteId] = useState<string | null>(null);
  const { notes, settings } = store.state;
  const groups = useMemo(() => computeVisibleNotes(notes, settings), [notes, settings]);

  function restoreHiddenNote(note: Note) {
    store.bringNoteToFront(note.id);
    setOverflowOpen(false);
  }

  return (
    <>
      <section className="note-surface" aria-label="桌面贴纸">
        <button className="surface-action" type="button" aria-label="新建贴纸" onClick={store.addNote}>
          <span aria-hidden="true" />
        </button>

        {groups.visible.map((note) => (
          <StickyNote
            key={note.id}
            note={note}
            settings={settings}
            isMenuOpen={activeMenuNoteId === note.id}
            onToggleMenu={() =>
              setActiveMenuNoteId(activeMenuNoteId === note.id ? null : note.id)
            }
            onChange={store.updateNote}
            onDelete={store.deleteNote}
            onOpenSettings={() => {
              setActiveMenuNoteId(null);
              setSettingsOpen(true);
            }}
          />
        ))}
      </section>

      {groups.hidden.length > 0 && (
        <OverflowTag
          count={groups.hidden.length}
          active={overflowOpen}
          onClick={() => setOverflowOpen((current) => !current)}
        />
      )}

      {overflowOpen && <OverflowPanel notes={groups.hidden} maxLines={settings.maxLinesPerNote} onSelect={restoreHiddenNote} />}

      {settingsOpen && (
        <SettingsPopover
          settings={settings}
          onChange={store.updateSettings}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </>
  );
}
