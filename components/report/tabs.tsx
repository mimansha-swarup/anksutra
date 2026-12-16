"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

type Props = { label: string; tabs: { id: string; label: string; panel: ReactNode }[] };

/** Without JavaScript the tab buttons are hidden and every panel is shown. */
export function Tabs({ label, tabs }: Props) {
  const [active, setActive] = useState(0);
  /** Which side the next panel slides in from. Null until a tab is chosen, so nothing moves on load. */
  const [slideFrom, setSlideFrom] = useState<string | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function select(next: number) {
    if (next === active) return;
    setSlideFrom(next > active ? "40px" : "-40px");
    setActive(next);
  }

  function handleKeyDown(event: KeyboardEvent) {
    const next = {
      ArrowRight: (active + 1) % tabs.length,
      ArrowLeft: (active - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    buttons.current[next]?.focus();
  }

  return (
    <>
      <noscript>
        <style>{".tab-list{display:none!important}.tab-panel{display:block!important;margin-top:1.5rem}"}</style>
      </noscript>
      <div role="tablist" aria-label={label} className="tab-list mb-6 flex flex-wrap gap-2" onKeyDown={handleKeyDown}>
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            ref={(element) => {
              buttons.current[i] = element;
            }}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-controls={`panel-${tab.id}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => select(i)}
            className="min-h-11.5 cursor-pointer rounded-full border border-field-line px-4 text-[0.9375rem] font-medium text-mist transition-colors duration-300 hover:border-gold aria-selected:border-ivory aria-selected:bg-ivory aria-selected:font-semibold aria-selected:text-[#120e24] sm:px-5"
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, i) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`panel-${tab.id}`}
          aria-labelledby={`tab-${tab.id}`}
          className={`tab-panel ${i !== active ? "hidden" : slideFrom ? "tab-slide" : ""}`}
          style={{ "--from": slideFrom } as CSSProperties}
        >
          {tab.panel}
        </div>
      ))}
    </>
  );
}
