import type { Settings } from '@/shared/types';

type SettingsPopoverProps = {
  settings: Settings;
  onChange: (settings: Partial<Settings>) => void;
  onClose: () => void;
};

const fixedOptions = [1, 2, 3, 5];

/**
 * 显示设置浮层：集中调整贴纸数量、行数、透明度和字号。
 */
export function SettingsPopover({ settings, onChange, onClose }: SettingsPopoverProps) {
  function updateNumber(key: 'maxVisibleNotes' | 'maxLinesPerNote', value: number) {
    if (Number.isFinite(value)) {
      onChange({ [key]: value });
    }
  }

  return (
    <aside className="settings-popover" aria-label="显示设置">
      <div className="settings-header">
        <strong>显示设置</strong>
        <button type="button" onClick={onClose} aria-label="关闭设置">
          ×
        </button>
      </div>

      <SettingSegment
        label="最大显示"
        value={settings.maxVisibleNotes}
        onChange={(value) => updateNumber('maxVisibleNotes', value)}
      />

      <SettingSegment
        label="显示行数"
        value={settings.maxLinesPerNote}
        onChange={(value) => updateNumber('maxLinesPerNote', value)}
      />

      <label className="settings-check">
        <input
          type="checkbox"
          checked={settings.showPinnedOnly}
          onChange={(event) => onChange({ showPinnedOnly: event.target.checked })}
        />
        只显示置顶贴纸
      </label>

      <label className="settings-slider">
        <span>透明度</span>
        <input
          type="range"
          min="0.35"
          max="1"
          step="0.05"
          value={settings.opacity}
          onChange={(event) => onChange({ opacity: Number(event.target.value) })}
        />
      </label>

      <label className="settings-slider">
        <span>字号</span>
        <input
          type="range"
          min="12"
          max="28"
          step="1"
          value={settings.fontSize}
          onChange={(event) => onChange({ fontSize: Number(event.target.value) })}
        />
      </label>
    </aside>
  );
}

type SettingSegmentProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
};

function SettingSegment({ label, value, onChange }: SettingSegmentProps) {
  return (
    <div className="settings-row">
      <span>{label}</span>
      <div className="segmented-control">
        {fixedOptions.map((option) => (
          <button
            key={option}
            className={value === option ? 'is-selected' : ''}
            type="button"
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
        <input
          aria-label={`${label}自定义`}
          min="1"
          max="20"
          type="number"
          value={value}
          onChange={(event) => {
            const nextValue = Number(event.target.value);

            if (Number.isFinite(nextValue)) {
              onChange(nextValue);
            }
          }}
        />
      </div>
    </div>
  );
}
