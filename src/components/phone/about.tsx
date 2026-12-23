import { experience, stack, topTools } from "@/content/site";
import { StackFilter } from "../stack-filter";

/** Phones only: the tools that matter most, and the rest behind a tap. */
export function PhoneStack() {
  const count = stack.reduce((n, row) => n + row.items.length, 0);

  return (
    <div className="roomy:hidden">
      <ul className="mt-5 flex flex-wrap gap-2">
        {topTools.map((name) => (
          <li key={name} className="toy rounded-xl bg-ink px-3 py-2.5 text-lg text-white">
            {name}
          </li>
        ))}
      </ul>
      <details className="fold mt-6">
        <summary>All {count} tools, by project</summary>
        <StackFilter />
      </details>
    </div>
  );
}

export function PhoneExperience() {
  return (
    <div className="mt-4 roomy:hidden">
      {experience.map((job) => {
        const head = (
          <span className="block">
            <span className="block text-lg leading-snug font-bold">{job.title}</span>
            <span className="mt-1 block font-normal">{job.where}</span>
            <span className="block font-normal text-muted">{job.when}</span>
          </span>
        );
        return job.points.length ? (
          <details key={job.title} className="fold">
            <summary>{head}</summary>
            <ul className="grid list-disc gap-2.5 pl-5 marker:text-tomato">
              {job.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            {job.link && (
              <a href={job.link.href} className="link mt-2">
                {job.link.label}
              </a>
            )}
          </details>
        ) : (
          <div key={job.title} className="border-t border-ink/15 py-4">
            {head}
          </div>
        );
      })}
    </div>
  );
}
