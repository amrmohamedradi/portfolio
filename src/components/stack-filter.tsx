"use client";

import { useState } from "react";
import { places, stack, type Place } from "@/content/site";

const TONES = ["bg-tomato text-white", "bg-sun", "bg-blue text-white", "bg-pink", "bg-leaf text-white"];

export function StackFilter() {
  const [place, setPlace] = useState<Place | null>(null);
  const options: { id: Place | null; label: string }[] = [{ id: null, label: "Everything" }, ...places];

  return (
    <>
      <div role="group" aria-label="Show the tools used in" className="mt-8 flex flex-wrap gap-3">
        {options.map((option) => (
          <button key={option.label} type="button" aria-pressed={place === option.id} onClick={() => setPlace(option.id)} className="btn btn-tint">
            {option.label}
          </button>
        ))}
      </div>

      <dl className="mt-12 grid gap-9 md:gap-7">
        {stack.map((row, r) => (
          <div key={row.group} className="grid gap-x-8 gap-y-3 md:grid-cols-[12rem_1fr]">
            <dt className="font-bold md:pt-3.5">{row.group}</dt>
            <dd>
              <ul className="flex flex-wrap gap-2.5">
                {row.items.map((item, i) => {
                  const off = place !== null && !item.in.includes(place);
                  return (
                    <li
                      key={item.name}
                      style={{ transitionDelay: `${(r * 3 + i) * 12}ms` }}
                      className={`toy rounded-2xl px-4 py-3 text-[clamp(1.25rem,2.3vw,1.8rem)] transition-[transform,opacity,background-color,color] duration-300 ease-out ${
                        off ? "translate-y-1.5 scale-90 bg-foam text-muted opacity-60" : TONES[r % TONES.length]
                      }`}
                    >
                      {item.name}
                      {off && <span className="sr-only"> (not used here)</span>}
                    </li>
                  );
                })}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
