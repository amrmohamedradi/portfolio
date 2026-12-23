"use client";

import Link from "next/link";
import { useRef } from "react";
import { ProjectStreet } from "./project-street";

export function MobileMenu({ links, cv, place }: { links: { label: string; id: string }[]; cv: string; place: string }) {
  const menu = useRef<HTMLDivElement>(null);
  const close = () => menu.current?.hidePopover();
  const item = "toy flex min-h-14 items-center rounded-2xl px-4 text-3xl active:bg-foam aria-[current]:bg-foam";

  return (
    <div className="md:hidden">
      <button type="button" popoverTarget="menu" className="nav-item cursor-pointer">
        Menu
      </button>
      <div ref={menu} id="menu" popover="auto" className="menu">
        <div className="card m-3 overflow-hidden" data-solid>
          <div className="flex items-center justify-between pt-2 pr-2 pl-5">
            <p className="font-bold">Projects</p>
            <button type="button" popoverTarget="menu" popoverTargetAction="hide" className="flex min-h-11 cursor-pointer items-center rounded-xl px-3.5 font-bold active:bg-foam">
              Close
            </button>
          </div>
          <nav aria-label="Mobile">
            <ProjectStreet active={place} onPick={close} />
            <div className="flex flex-col gap-1 p-3">
              {links.map((link) => (
                <Link key={link.id} href={`/#${link.id}`} onClick={close} aria-current={place === link.id ? "true" : undefined} className={item}>
                  {link.label}
                </Link>
              ))}
              <a href={cv} className="btn btn-sun mt-2 text-lg">
                My CV
              </a>
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}
