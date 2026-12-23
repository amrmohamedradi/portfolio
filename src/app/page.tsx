import Link from "next/link";
import { ViewTransition } from "react";
import { Contact } from "@/components/contact";
import { Header } from "@/components/header";
import { NightSwitch } from "@/components/night-switch";
import { PhoneExperience, PhoneStack } from "@/components/phone/about";
import { PhoneContact, PhoneHome, PhoneProject } from "@/components/phone/scenes";
import { OrderControls, RoleControls, SearchControls } from "@/components/project-controls";
import { StackFilter } from "@/components/stack-filter";
import { TownStage } from "@/components/town-stage";
import { experience, profile, projects, type Slug } from "@/content/site";

const controls: Record<Slug, React.ReactNode> = {
  orderflow: <OrderControls />,
  vertex: <SearchControls />,
  byway: <RoleControls />,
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
            <section id="home" data-view="home" className="on-sea h-svh roomy:min-h-[34rem] compact:snap-start compact:snap-always">
              <PhoneHome />
              <div className="compact:hidden shell pointer-events-none grid gap-x-10 gap-y-5 pt-[clamp(5.5rem,12svh,7.5rem)] lg:grid-cols-[1fr_24rem]">
                <h1 className="land text-[min(12vw,4.25rem)] lg:text-[clamp(3.25rem,min(6.3vw,11svh),5.75rem)]" data-text>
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

            {projects.map((project, i) => (
              <section
                key={project.slug}
                id={project.slug}
                data-view={project.slug}
                className="on-sea relative compact:h-svh compact:snap-start compact:snap-always roomy:h-[190svh] roomy:scroll-mt-[-46svh]"
              >
                <PhoneProject project={project}>
                  {controls[project.slug]}
                </PhoneProject>
                <div className="pointer-events-none sticky top-0 flex h-svh items-center text-ink compact:hidden">
                  <div className="shell">
                    <article data-solid className={`card pointer-events-auto w-[27rem] p-8 ${i % 2 ? "ml-auto" : ""}`}>
                      <h2 className="text-[clamp(2.2rem,4vw,3.4rem)]">{project.name}</h2>
                      <p className="mt-3">{project.summary}</p>
                      {controls[project.slug]}
                      <div className="mt-3 flex flex-wrap gap-x-6">
                        <Link href={`/work/${project.slug}`} className="link">
                          How it is built
                        </Link>
                        <a href={project.links[0].href} className="link">
                          {project.links[0].label}
                        </a>
                      </div>
                    </article>
                  </div>
                </div>
              </section>
            ))}

            <div data-cover data-solid className="relative compact:snap-start compact:snap-always compact:min-h-svh compact:pb-24 rounded-[clamp(2rem,5vw,4.5rem)] bg-paper">
              <section id="stack" className="shell compact:pt-20 compact:pb-12 roomy:pt-36 roomy:pb-28">
                <h2 className="text-[clamp(2.4rem,5.4vw,4.6rem)]">What I build with</h2>
                <PhoneStack />
                <div className="compact:hidden">
                  <p className="mt-4 max-w-[48ch] text-lg">Pick a project to see the tools it used.</p>
                  <StackFilter />
                </div>
              </section>

              <section id="experience" className="shell compact:scroll-mt-10 compact:pt-6 compact:pb-10 roomy:pb-36">
                <h2 className="text-[clamp(2.4rem,5.4vw,4.6rem)]">Experience and studies</h2>
                <PhoneExperience />
                <div className="compact:hidden mt-12 grid gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-20">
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
          <footer id="contact" data-view="contact" className="on-sea relative h-svh compact:snap-start compact:snap-always roomy:min-h-[38rem] roomy:scroll-mt-[-6rem]">
            <PhoneContact />
            <div className="shell pt-28 compact:hidden">
              <Contact title={"The lights are on.\nSay hello."} />
            </div>
          </footer>
        </div>
      </ViewTransition>
    </>
  );
}
