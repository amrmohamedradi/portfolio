"use client";

import { useEffect, useRef } from "react";
import { useTown } from "@/world/store";

/**
 * The little van on the road under the navbar. It parks under the link of the
 * section on screen. On phones there are no links, so it drives along the road
 * as the visitor moves through the page.
 */
export function NavVan({ stop, progress }: { stop: string; progress: number }) {
  const van = useRef<HTMLDivElement>(null);
  const at = useRef<number | null>(null);
  const { stage } = useTown();

  useEffect(() => {
    const el = van.current;
    const road = el?.parentElement;
    if (!el || !road) return;

    const park = (drive: boolean) => {
      const box = road.getBoundingClientRect();
      const link = road.parentElement!.querySelector<HTMLElement>(`[data-stop="${stop}"]`);
      const seen = link && link.offsetWidth > 0 && matchMedia("(min-width: 768px)").matches;
      const half = el.offsetWidth / 2;
      const target = seen
        ? link.getBoundingClientRect().left - box.left + link.offsetWidth / 2 - half
        : 14 + (box.width - 28 - half * 2) * progress;
      const x = Math.round(target);
      const from = at.current ?? x;
      if (x !== from) el.style.setProperty("--dir", x < from ? "-1" : "1");
      const time = drive && at.current !== null ? Math.min(520 + Math.abs(x - from) * 0.9, 1150) : 0;
      el.style.setProperty("--time", `${time}ms`);
      el.style.setProperty("--x", `${x}px`);
      el.style.setProperty("--spin", `${Math.round(x * 14)}deg`);
      el.style.opacity = "1";
      at.current = x;
    };

    park(true);
    // Keep the van under its link when the window or the fonts change.
    let first = true;
    const watch = new ResizeObserver(() => {
      if (first) first = false;
      else park(false);
    });
    watch.observe(road);
    return () => watch.disconnect();
  }, [stop, progress]);

  return (
    <div ref={van} className="nav-van" aria-hidden="true">
      <svg viewBox="0 0 46 24" className="h-full overflow-visible">
        <path className="nav-beam" d="M44 13.5 70 7v15L44 17z" fill="#ffe28a" />
        {stage >= 0 && <path className="nav-parcel" d="M9-5h10v7H9z" fill="#dfa468" />}
        <rect x="1" y="2" width="28" height="17" rx="3" fill="#fffaf2" />
        <path d="M1 11h28v4H1z" fill="#f4492f" />
        <path d="M30 6h7.5a3 3 0 0 1 2.7 1.7l2.4 4.8 1.6.8a2 2 0 0 1 1 1.7V19H30z" fill="#f4492f" />
        <path d="M33 8.5h4.2l2 4H33z" fill="#a9e0ff" />
        <circle cx="43.6" cy="15.3" r="1.3" fill="#ffc83a" />
        {[10, 36].map((x) => (
          <g key={x} className="nav-wheel">
            <circle cx={x} cy="19" r="4.4" fill="#0f1a42" />
            <path d={`M${x - 2.2} 19h4.4M${x} 16.8v4.4`} stroke="#c9d3e6" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        ))}
      </svg>
    </div>
  );
}
