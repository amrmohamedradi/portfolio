"use client";

import { town, useTown } from "@/world/store";

export function NightSwitch() {
  const { dark, live } = useTown();
  if (!live) return null;

  return (
    <button
      type="button"
      onClick={() => town.setNight(!dark)}
      aria-pressed={dark}
      aria-label="Night in the town"
      className="grid size-11 cursor-pointer place-items-center rounded-xl transition-colors duration-150 hover:bg-(--plate-tint)"
    >
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {dark ? (
          <path d="M20 14.5A8.2 8.2 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5Z" fill="var(--color-sun)" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4.2" fill="var(--color-sun)" />
            <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
          </>
        )}
      </svg>
    </button>
  );
}
