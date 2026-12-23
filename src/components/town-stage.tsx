"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import film from "@/assets/vertex-search.webp";
import { town } from "@/world/store";
import picture from "@/assets/town/home.webp";

/**
 * The 3D town behind the home page. three.js is loaded after the text is on
 * screen. Without WebGL, or with data saver on, a still picture is shown.
 */
export function TownStage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<"loading" | "live" | "picture">("loading");

  useEffect(() => {
    let stop = false;
    let world: { dispose: () => void } | undefined;
    let timer: ReturnType<typeof setInterval> | undefined;

    const fallback = () => {
      if (stop) return;
      setMode("picture");
      // Orders still move, just without the van.
      timer = setInterval(() => town.advance(), 1300);
    };

    (async () => {
      const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      if (saver) return fallback();
      try {
        const [{ createWorld }] = await Promise.all([import("@/world/world"), document.fonts.ready]);
        if (stop || !canvas.current) return;
        const font = getComputedStyle(document.documentElement).getPropertyValue("--font-bagel").trim() || "sans-serif";
        await document.fonts.load(`40px ${font}`).catch(() => {});
        if (stop) return;
        world = createWorld(canvas.current, {
          font,
          film: film.src,
          still: matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
        setMode("live");
        town.setLive(true);
      } catch {
        fallback();
      }
    })();

    return () => {
      stop = true;
      clearInterval(timer);
      world?.dispose();
      town.setLive(false);
    };
  }, []);

  return (
    <div className="fixed inset-x-0 top-0 h-lvh overflow-hidden bg-sea" aria-hidden="true">
      {mode === "picture" ? (
        <div className="absolute inset-x-0 compact:portrait:top-[27%] compact:portrait:h-[46%] compact:portrait:mask-b-from-85% compact:landscape:inset-y-0 compact:landscape:left-80 roomy:bottom-0 roomy:h-full roomy:translate-y-[9%]">
          <Image src={picture} alt="" fill placeholder="blur" sizes="100vw" className="object-cover object-bottom" />
        </div>
      ) : (
        <canvas ref={canvas} className="block size-full touch-pan-y" />
      )}
    </div>
  );
}
