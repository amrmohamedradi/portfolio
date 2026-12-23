import Link from "next/link";
import { ViewTransition } from "react";
import { Contact } from "@/components/contact";
import { Header } from "@/components/header";
import { NightSwitch } from "@/components/night-switch";
import { OrderControls, RoleControls, SearchControls } from "@/components/project-controls";
import { StackFilter } from "@/components/stack-filter";
import { TownStage } from "@/components/town-stage";
import { experience, profile, projects, type Slug } from "@/content/site";

const controls: Record<Slug, React.ComponentType<{ short: string }>> = {
  orderflow: OrderControls,
  vertex: SearchControls,
  byway: RoleControls,
};

export default function Home() {
  return (
    <>
      <Header>
        <NightSwitch />
      </Header>
      <ViewTransition enter="page" exit="page" default="none">
        <div>
          <TownStage />
          <main id="main" className="relative">
            {/* The town reads data-view to know where the camera should be. */}
            <section id="home" data-view="home" className="on-sea h-svh min-h-[34rem]">
              <div className="shell pointer-events-none grid gap-x-10 gap-y-5 pt-[clamp(5.5rem,12svh,7.5rem)] md:landscape:compact:grid-cols-[1fr_20rem] lg:grid-cols-[1fr_24rem]">
                <h1 className="land text-[min(12vw,15svh,4.25rem)] lg:text-[clamp(3.25rem,min(6.3vw,11svh),5.75rem)]" data-text>
                  Hi, I’m Amr. <br />I build web apps <br />end to end.
                </h1>
                <div className="lg:pt-3" data-text>
                  <p className="land max-w-[42ch] text-[1.0625rem] leading-normal font-medium [--i:2] md:text-lg">{profile.hello}</p>
                  <div className="land mt-5 flex flex-wrap gap-3 *:pointer-events-auto [--i:3] [--r:1deg]">
                    <a href="#orderflow" className="btn btn-main">
                      See the projects
                    </a>
                    <a href={profile.cv} className="btn btn-plain">
                      Open my CV
                    </a>
                  </div>
                </div>
              </div>
            </section>

            {projects.map((project, i) => {
              const Controls = controls[project.slug];
              const [link] = project.links;
              return (
                <section key={project.slug} id={project.slug} data-view={project.slug} className="relative h-[190svh] scroll-mt-[-46svh]">
                  <div className="pointer-events-none sticky top-0 flex h-svh items-end compact:pb-3 roomy:items-center">
                    <div className="shell compact:w-[min(100%-1.5rem,76rem)]">
                      <article
                        data-solid
                        className={`card pointer-events-auto w-full compact:rounded-3xl compact:px-4 compact:pt-2 compact:pb-4 md:w-[27rem] compact:portrait:mx-auto roomy:p-8 ${i % 2 ? "md:ml-auto" : ""}`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <h2 className="text-[clamp(2.2rem,4vw,3.4rem)] compact:text-[1.65rem]">{project.name}</h2>
                          <div className="flex gap-x-4 text-[0.9375rem] roomy:hidden">
                            <Link href={`/work/${project.slug}`} className="link" aria-label={`How ${project.name} is built`}>
                              Details
                            </Link>
                            <a href={link.href} className="link" aria-label={`${project.name}: ${link.label}`}>
                              {link.label.split(" and ")[0]}
                            </a>
                          </div>
                        </div>
                        <p className="mt-3 compact:hidden">{project.summary}</p>
                        <Controls short={project.short} />
                        <div className="mt-3 flex flex-wrap gap-x-6 compact:hidden">
                          <Link href={`/work/${project.slug}`} className="link">
                            How it is built
                          </Link>
                          <a href={link.href} className="link">
                            {link.label}
                          </a>
                        </div>
                      </article>
                    </div>
                  </div>
                </section>
              );
            })}

            <div data-cover data-solid className="relative rounded-[clamp(2rem,5vw,4.5rem)] bg-paper">
              <section id="stack" className="shell pt-24 pb-20 md:pt-36 md:pb-28">
                <h2 className="text-[clamp(2.4rem,5.4vw,4.6rem)]">What I build with</h2>
                <p className="mt-4 max-w-[48ch] text-lg">Pick a project to see the tools it used.</p>
                <StackFilter />
              </section>

              <section id="experience" className="shell pb-24 md:pb-36">
                <h2 className="text-[clamp(2.4rem,5.4vw,4.6rem)]">Experience and studies</h2>
                <div className="mt-12 grid gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-20">
                  {experience.map((job) => (
                    <div key={job.title} className="rise">
                      <p className="font-semibold text-brick">{job.when}</p>
                      <h3 className="mt-2 text-[clamp(1.4rem,2.4vw,2rem)]">{job.title}</h3>
                      <p className="mt-1 text-lg">{job.where}</p>
                      {job.points.length > 0 && (
                        <ul className="mt-6 grid max-w-[58ch] list-disc gap-3 pl-5 marker:text-tomato">
                          {job.points.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      )}
                      {job.link && (
                        <a href={job.link.href} className="link mt-4">
                          {job.link.label}
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </main>
          <footer id="contact" data-view="contact" className="on-sea relative h-svh min-h-[38rem] scroll-mt-[-6rem]">
            <div className="shell pt-24 md:pt-28">
              <Contact title={"The lights are on.\nSay hello."} />
            </div>
          </footer>
        </div>
      </ViewTransition>
    </>
  );
}
