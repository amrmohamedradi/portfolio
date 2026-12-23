import Link from "next/link";
import { profile, projects } from "@/content/site";
import { Building } from "../buildings";
import { NavVan } from "../nav-van";

const stops = [
  { id: "home", label: "Home", art: "home" },
  ...projects.map((p) => ({ id: p.slug, label: p.name, art: p.slug })),
  { id: "stack", label: "Tools and experience", art: "about" },
  { id: "contact", label: "Contact", art: "contact" },
] as const;

/** Phones only: name and CV at the top, the street of buildings under the thumb. */
export function PhoneBar({ place, paper }: { place: string; paper: boolean }) {
  const at = place === "experience" ? "stack" : place;

  return (
    <>
      <header className="phone-top on-sea" data-paper={paper ? "" : undefined} style={{ viewTransitionName: "phone-top" }}>
        <Link href="/#home" className="toy flex min-h-11 items-center text-xl">
          {profile.firstName} {profile.lastName}
        </Link>
        <a href={profile.cv} className="btn btn-sun min-h-11 px-4 py-1.5">
          My CV
        </a>
      </header>

      <nav aria-label="Main" className="phone-bar plate" data-solid style={{ viewTransitionName: "phone-bar" }}>
        <ul className="flex px-1.5 pt-1.5">
          {stops.map((stop) => (
            <li key={stop.id} className="min-w-0 flex-1">
              <Link href={`/#${stop.id}`} data-stop={stop.id} aria-label={stop.label} aria-current={at === stop.id ? "true" : undefined} className="phone-stop">
                <Building name={stop.art} />
              </Link>
            </li>
          ))}
        </ul>
        <div className="nav-road">
          <NavVan stop={at} />
        </div>
      </nav>
    </>
  );
}
