import { profile } from "@/content/site";
import { CopyEmail } from "./copy-email";

/** Words and links only. The home page puts the town at night behind it. */
export function Contact({ title }: { title: string }) {
  return (
    <div className="grid gap-x-12 gap-y-5 lg:grid-cols-[1fr_30rem]">
      <h2 data-text className="whitespace-pre-line text-[min(11vw,4.25rem)] lg:text-[clamp(3.25rem,min(6.3vw,11svh),5.75rem)]">{title}</h2>
      <div className="lg:pt-2" data-text>
        <p className="max-w-[44ch]">I am looking for a full stack or .NET role. Email is the fastest way to reach me.</p>
        <a href={`mailto:${profile.email}`} className="link mt-2 text-[clamp(1.05rem,4.4vw,1.45rem)] break-all">
          {profile.email}
        </a>
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2">
          <CopyEmail email={profile.email} />
          <a href={profile.linkedin} className="link">
            LinkedIn
          </a>
          <a href={profile.github} className="link">
            GitHub
          </a>
          <a href={profile.cv} className="link">
            CV
          </a>
          <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="link">
            {profile.phone}
          </a>
        </div>
      </div>
    </div>
  );
}
