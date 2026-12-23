import Link from "next/link";
import { projects } from "@/content/site";
import { Building } from "./buildings";

/** The three project buildings side by side. Each one flies the camera to its place in the town. */
export function ProjectStreet({ active, onPick }: { active: string; onPick: () => void }) {
  return (
    <ul className="street">
      {projects.map((project) => (
        <li key={project.slug}>
          <Link href={`/#${project.slug}`} onClick={onPick} aria-current={active === project.slug ? "true" : undefined} className="street-lot">
            <Building slug={project.slug} />
            <span className="toy">{project.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
