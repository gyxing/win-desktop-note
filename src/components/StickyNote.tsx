import { useEffect, useRef, useState } from 'react';
import type { Note, Settings } from '@/shared/types';

type StickyNoteProps = {
  note: Note;
  settings: Settings;
  isMenuOpen: boolean;
  onToggleMenu: () => void;
  onChange: (input: Partial<Omit<Note, 'id' | 'createdAt'>> & { id: string }) => void;
  onDelete: (id: string) => void;
  onOpenSettings: () => void;
};

type DragState = {
  startX: number;
  startY: number;
  noteX: number;
  noteY: number;
  maxX: number;
  maxY: number;
  latestX: number;
  latestY: number;
};

/**
 * 单张桌面贴纸：展示纯文字内容，并处理编辑、拖拽和右键菜单。
 */
export function StickyNote({ note, settings, isMenuOpen, onToggleMenu, onChange, onDelete, onOpenSettings }: StickyNoteProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(note.text);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const noteRef = useRef<HTMLElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editing) {
      textareaRef.current?.focus();
    }
  }, [editing]);

  useEffect(() => {
    if (!editing) {
      setDraft(note.text);
    }
  }, [editing, note.text]);

  function saveDraft() {
    setEditing(false);
    if (draft.trim() !== note.text) {
      onChange({ id: note.id, text: draft.trim() || '空白贴纸' });
    }
  }

  function startDrag(event: React.PointerEvent<HTMLElement>) {
    if (editing || isMenuOpen) {
      return;
    }

    const noteElement = noteRef.current;
    const surfaceElement = noteElement?.parentElement;

    if (!noteElement || !surfaceElement) {
      return;
    }

    const maxX = Math.max(0, surfaceElement.clientWidth - noteElement.offsetWidth);
    const maxY = Math.max(0, surfaceElement.clientHeight - noteElement.offsetHeight);

    event.currentTarget.setPointerCapture(event.pointerId);
    setDragState({
      startX: event.clientX,
      startY: event.clientY,
      noteX: note.x,
      noteY: note.y,
      maxX,
      maxY,
      latestX: note.x,
      latestY: note.y
    });
  }

  function moveDrag(event: React.PointerEvent<HTMLElement>) {
    if (!dragState) {
      return;
    }

    const nextX = clampNumber(dragState.noteX + event.clientX - dragState.startX, 0, dragState.maxX);
    const nextY = clampNumber(dragState.noteY + event.clientY - dragState.startY, 0, dragState.maxY);

    setDragState({
      ...dragState,
      latestX: nextX,
      latestY: nextY
    });

    onChange({
      id: note.id,
      x: nextX,
      y: nextY,
      updatedAt: note.updatedAt
    });
  }

  function endDrag() {
    if (dragState && (dragState.latestX !== dragState.noteX || dragState.latestY !== dragState.noteY)) {
      onChange({
        id: note.id,
        x: dragState.latestX,
        y: dragState.latestY
      });
    }

    setDragState(null);
  }

  function closeMenu() {
    if (isMenuOpen) {
      onToggleMenu();
    }
  }

  return (
    <article
      ref={noteRef}
      className={`sticky-note${note.pinned ? ' is-pinned' : ''}`}
      style={{
        left: note.x,
        top: note.y,
        zIndex: note.zIndex,
        backgroundColor: note.color,
        opacity: settings.opacity,
        fontSize: settings.fontSize
      }}
      onDoubleClick={() => {
        closeMenu();
        setEditing(true);
      }}
      onContextMenu={(event) => {
        event.preventDefault();
        onToggleMenu();
      }}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {editing ? (
        <textarea
          ref={textareaRef}
          className="note-editor"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={saveDraft}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setDraft(note.text);
              setEditing(false);
            }

            if (event.key === 'Enter' && event.ctrlKey) {
              saveDraft();
            }
          }}
        />
      ) : (
        <p className="note-text" style={{ WebkitLineClamp: settings.maxLinesPerNote }}>
          {note.text}
        </p>
      )}

      {isMenuOpen && (
        <div className="note-menu" onPointerDown={(event) => event.stopPropagation()}>
          <button
            type="button"
            onClick={() => {
              onChange({ id: note.id, pinned: !note.pinned });
              closeMenu();
            }}
          >
            {note.pinned ? '取消置顶' : '置顶'}
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenSettings();
              closeMenu();
            }}
          >
            显示设置
          </button>
          <button
            type="button"
            onClick={() => {
              onDelete(note.id);
              closeMenu();
            }}
          >
            删除
          </button>
        </div>
      )}
    </article>
  );
}

function clampNumber(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
