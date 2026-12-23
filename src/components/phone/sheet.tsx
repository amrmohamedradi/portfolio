"use client";

import { useRef } from "react";

/** A button that opens a sheet from the bottom. Drag the sheet down to close it. */
export function Sheet({ button, title, children }: { button: string; title: string; children: React.ReactNode }) {
  const sheet = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ y: number; at: number } | null>(null);

  const open = () => {
    drag.current = null;
    if (sheet.current?.open) return;
    sheet.current?.showModal();
    // The camera makes room for the sheet.
    dispatchEvent(new Event("resize"));
  };

  const move = (e: React.PointerEvent) => {
    if (!drag.current || !sheet.current) return;
    const y = e.clientY - drag.current.y;
    // Upwards it resists, downwards it follows the finger.
    sheet.current.style.transition = "none";
    sheet.current.style.transform = `translateY(${y > 0 ? y : y / 6}px)`;
  };

  const drop = (e: React.PointerEvent) => {
    if (!drag.current || !sheet.current) return;
    const y = e.clientY - drag.current.y;
    const speed = y / Math.max(e.timeStamp - drag.current.at, 1);
    drag.current = null;
    sheet.current.style.transition = "";
    sheet.current.style.transform = "";
    if (y > 90 || (y > 12 && speed > 0.4)) sheet.current.close();
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        onPointerDown={(e) => (drag.current = { y: e.clientY, at: 0 })}
        onPointerMove={(e) => {
          if (e.buttons && drag.current && drag.current.y - e.clientY > 22) open();
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        aria-haspopup="dialog"
        className="btn btn-plain touch-none"
      >
        {button}
      </button>
      <dialog
        ref={sheet}
        aria-label={title}
        data-solid
        className="sheet"
        onClose={() => dispatchEvent(new Event("resize"))}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div
          className="touch-none px-5 pt-2.5"
          onPointerDown={(e) => {
            if ((e.target as Element).closest("button")) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { y: e.clientY, at: e.timeStamp };
          }}
          onPointerMove={move}
          onPointerUp={drop}
          onPointerCancel={drop}
        >
          <div className="mx-auto h-1.5 w-11 rounded-full bg-ink/25" />
          <div className="mt-1 flex items-center justify-between">
            <h2 className="text-3xl">{title}</h2>
            <button type="button" onClick={() => sheet.current?.close()} className="-mr-3 flex min-h-11 cursor-pointer items-center rounded-xl px-3 font-bold active:bg-foam">
              Close
            </button>
          </div>
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 pt-1 pb-6">{children}</div>
      </dialog>
    </>
  );
}
