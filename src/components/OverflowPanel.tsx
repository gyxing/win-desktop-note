import type { Note } from '@/shared/types';

type OverflowPanelProps = {
  notes: Note[];
  maxLines: number;
  onSelect: (note: Note) => void;
};

/**
 * 收纳面板：展示超过桌面显示数量的隐藏贴纸。
 */
export function OverflowPanel({ notes, maxLines, onSelect }: OverflowPanelProps) {
  return (
    <aside className="overflow-panel" aria-label="收纳贴纸">
      {notes.map((note) => (
        <button key={note.id} className="overflow-item" type="button" onClick={() => onSelect(note)}>
          <span style={{ WebkitLineClamp: maxLines }}>{note.text}</span>
        </button>
      ))}
    </aside>
  );
}
