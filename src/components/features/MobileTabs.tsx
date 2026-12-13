import type { CSSProperties, ReactNode } from 'react';

export interface MobileTab {
  id: string;
  label: string;
  icon?: ReactNode;
}

interface Props {
  tabs: MobileTab[];
  value: string;
  onChange: (id: string) => void;
  /** Accessible name of the tab group, e.g. "Vocal studio sections". */
  label: string;
}

/**
 * Phone-only section switcher with the same look as the recording room. Pair it with `data-mpanel` / `data-active`
 * on the sections it controls (see index.css): below 768 px only the active panel shows, from 768 px up every panel
 * is visible and this bar is hidden.
 */
export default function MobileTabs({ tabs, value, onChange, label }: Props) {
  return (
    <div className="mtabs" role="tablist" aria-label={label} style={{ '--n': tabs.length } as CSSProperties}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={value === tab.id}
          tabIndex={value === tab.id ? 0 : -1}
          data-tab-id={tab.id}
          className={value === tab.id ? 'active' : ''}
          onClick={() => onChange(tab.id)}
          onKeyDown={(event) => {
            if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
            event.preventDefault();
            const current = tabs.findIndex((item) => item.id === value);
            const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
            onChange(tabs[nextIndex].id);
            const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
            buttons?.[nextIndex]?.focus();
          }}
        >
          {tab.icon && <span aria-hidden="true">{tab.icon}</span>}
          {tab.label}
        </button>
      ))}
    </div>
  );
}
