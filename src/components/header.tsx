"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { profile, projects, type Slug } from "@/content/site";
import { NavVan } from "./nav-van";
import { PhoneBar } from "./phone/bar";
import { ProjectStreet } from "./project-street";

export const navLinks = [
  { label: "Stack", id: "stack" },
  { label: "Experience", id: "experience" },
  { label: "Contact", id: "contact" },
];

const slugs: string[] = projects.map((p) => p.slug);
/** Every place on the home page, in order. */
const places = ["home", ...slugs, ...navLinks.map((l) => l.id)];

/** The place that is in the middle of the window. */
function usePlace(fixed?: Slug) {
  const [place, setPlace] = useState<string>(fixed ?? "home");
  useEffect(() => {
    if (fixed) return;
    const middle = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setPlace(e.target.id)),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    places.forEach((id) => {
      const el = document.getElementById(id);
      if (el) middle.observe(el);
    });
    return () => middle.disconnect();
  }, [fixed]);
  return place;
}

/** True while the white part of the page is behind the top of the window. */
function usePaper(always: boolean) {
  const [paper, setPaper] = useState(always);
  useEffect(() => {
    const cover = document.querySelector("[data-cover]");
    if (always || !cover) return;
    const top = new IntersectionObserver(([e]) => setPaper(e.isIntersecting), { rootMargin: "-8px 0px -94% 0px" });
    top.observe(cover);
    return () => top.disconnect();
  }, [always]);
  return paper;
}

/** Pass `project` on a project page, so the van waits under Projects. */
export function Header({ children, project }: { children?: React.ReactNode; project?: Slug }) {
  const place = usePlace(project);
  const paper = usePaper(!!project);
  const inProjects = slugs.includes(place);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const openUnderButton = () => {
    const box = button.current?.getBoundingClientRect();
    if (box) panel.current?.style.setProperty("--left", `${box.left + box.width / 2}px`);
  };

  return (
    <>
    <PhoneBar place={place} paper={paper} />
    <header className="compact:hidden pointer-events-none fixed inset-x-0 top-0 z-40" style={{ viewTransitionName: "site-header" }}>
      <div className="plate pointer-events-auto mx-auto w-[min(100%-2.5rem,76rem)]" data-solid>
        <div className="flex h-14 items-center gap-1 px-3">
          <Link href="/#home" data-stop="home" className="toy mr-auto flex min-h-11 items-center px-3 text-xl whitespace-nowrap">
            {profile.firstName} {profile.lastName}
          </Link>

          <nav aria-label="Main" className="flex items-center gap-1">
            <button ref={button} type="button" popoverTarget="projects-menu" data-stop="projects" aria-current={inProjects ? "true" : undefined} className="nav-item cursor-pointer gap-1.5">
              Projects
              <svg viewBox="0 0 12 12" className="nav-arrow size-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 4.2 6 8l4-3.8" />
              </svg>
            </button>
            {navLinks.map((link) => (
              <Link key={link.id} href={`/#${link.id}`} data-stop={link.id} aria-current={place === link.id ? "true" : undefined} className="nav-item">
                {link.label}
              </Link>
            ))}
          </nav>

          {children}
          <a href={profile.cv} className="btn btn-sun min-h-10 whitespace-nowrap px-4 py-1.5 ml-1">
            My CV
          </a>
        </div>

        <div className="nav-road">
          <NavVan stop={inProjects ? "projects" : place} />
        </div>
      </div>

      <div ref={panel} id="projects-menu" popover="auto" onBeforeToggle={openUnderButton} className="menu menu-projects pointer-events-auto">
        <div className="card overflow-hidden" data-solid>
          <ProjectStreet active={place} onPick={() => panel.current?.hidePopover()} />
        </div>
      </div>
    </header>
    </>
  );
}
