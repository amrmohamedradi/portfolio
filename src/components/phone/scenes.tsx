"use client";

import Link from "next/link";
import { profile, vertexHits, type Project, type Slug } from "@/content/site";
import { NEXT_ROLE, town, useTown, type TownState } from "@/world/store";
import { Sheet } from "./sheet";

/*
  The phone version of each scene: a title over the sky, the town in the
  middle, and one big button under the thumb. The camera reads data-scene-top
  and data-scene-bottom to frame the building between them.
*/
function Scene({ title, line, children }: { title: React.ReactNode; line: React.ReactNode; children: React.ReactNode }) {
  return (
    <div data-scene className="scene">
      <div data-scene-top className="scene-top">
        {title}
        <div className="mx-auto mt-2 min-h-[2.8em] max-w-[34ch] leading-[1.4] font-medium landscape:mx-0">{line}</div>
      </div>
      <div data-scene-bottom className="scene-bottom">
        {children}
      </div>
    </div>
  );
}

export function PhoneHome() {
  return (
    <Scene title={<h1 className="land text-[min(15vw,4.5rem)] landscape:text-5xl">Hi, I’m {profile.firstName}.</h1>} line={<p className="land text-lg [--i:1]">{profile.role}</p>}>
      <a href="#orderflow" className="btn btn-main flex-1">
        See the projects
      </a>
    </Scene>
  );
}

const VISIT = { guest: "Visit as a guest", user: "Visit as a learner", admin: "Visit as an admin" };
const CAN = { guest: "", user: "A learner can browse, fill a cart and check out.", admin: "An admin runs the courses, but has no cart." };

/** What each project says and what its one button does. */
const play: Record<Slug, (s: TownState) => { button: string; line: string | null }> = {
  orderflow: (s) => ({ button: "Place an order", line: s.sent === 0 && s.brokerUp ? null : s.note }),
  vertex: (s) => {
    const hit = vertexHits[s.hit];
    return { button: hit ? "Ask another" : "Ask a question", line: hit ? `“${hit.query}” opens the lesson at ${hit.time}.` : null };
  },
  byway: (s) => ({ button: VISIT[NEXT_ROLE[s.role]], line: CAN[s.role] || null }),
};

export function PhoneProject({ project, children }: { project: Project; children: React.ReactNode }) {
  const { button, line } = play[project.slug](useTown());

  return (
    <Scene
      title={<h2 className="text-[min(13vw,4rem)] landscape:text-5xl">{project.name}</h2>}
      line={<p role="status">{line ?? project.short}</p>}
    >
      <button type="button" onClick={() => town.play(project.slug)} className="btn btn-main flex-1">
        {button}
      </button>
      <Sheet button="Details" title={project.name}>
        <p className="mt-1.5">{project.summary}</p>
        {children}
        <div className="mt-4 flex flex-wrap gap-x-6">
          <Link href={`/work/${project.slug}`} className="link">
            How it is built
          </Link>
          {project.links.map((link) => (
            <a key={link.href} href={link.href} className="link">
              {link.label}
            </a>
          ))}
        </div>
      </Sheet>
    </Scene>
  );
}

export function PhoneContact() {
  return (
    <Scene title={<h2 className="text-[min(10.2vw,3.75rem)] landscape:text-3xl whitespace-pre-line">{"The lights are on.\nSay hello."}</h2>} line={<p className="break-all select-all">{profile.email}</p>}>
      <div className="grid flex-1 grid-cols-3 gap-2.5">
        <a href={`mailto:${profile.email}`} className="btn btn-main col-span-3">
          Email me
        </a>
        <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="btn btn-plain">
          Call
        </a>
        <a href={profile.linkedin} className="btn btn-plain px-2">
          LinkedIn
        </a>
        <a href={profile.github} className="btn btn-plain px-2">
          GitHub
        </a>
      </div>
    </Scene>
  );
}
