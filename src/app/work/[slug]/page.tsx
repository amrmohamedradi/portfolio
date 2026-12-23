import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { Contact } from "@/components/contact";
import { Header } from "@/components/header";
import { OrderSim } from "@/components/order-sim";
import { shots, townShots } from "@/content/shots";
import { bywayRules, projects, vertexHits } from "@/content/site";

// Only the projects in site.ts exist. Any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  return project ? { title: project.name, description: project.summary } : {};
}

const H2 = "text-[clamp(2.2rem,4.6vw,3.9rem)]";

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const shot = shots[project.slug];

  return (
    <>
      <Header project={project.slug} />
      <ViewTransition enter="page" exit="page" default="none">
        <div>
          <main id="main" className="bg-paper">
            <section className="relative overflow-hidden bg-sea">
              <Image src={townShots[project.slug]} alt="" preload placeholder="blur" sizes="100vw" className="h-[clamp(20rem,62svh,40rem)] w-full object-cover object-center" />
              <div className="absolute inset-x-0 bottom-0 h-16 rounded-t-[clamp(2rem,5vw,4.5rem)] bg-paper" />
            </section>

            <section className="shell">
              <h1 className="text-[clamp(3.4rem,10vw,8rem)]">{project.name}</h1>
              <div className="mt-7 grid gap-x-16 gap-y-7 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
                <p className="max-w-[52ch] text-[clamp(1.2rem,1.8vw,1.45rem)] leading-snug">{project.overview}</p>
                <div>
                  <p className="max-w-[44ch] font-semibold">{project.stack}</p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    {project.links.map((link, i) => (
                      <a key={link.href} href={link.href} className={`btn ${i ? "btn-tint" : "btn-main"}`}>
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="shell pt-16 md:pt-24">
              {shot ? (
                <Image src={shot.main.src} alt={shot.main.alt} className="shot rise" placeholder="blur" sizes="(min-width: 1240px) 1216px, 92vw" />
              ) : (
                <div className="rounded-[clamp(1.5rem,4vw,3rem)] bg-sea p-4 sm:p-12 md:p-20">
                  <div className="mx-auto max-w-2xl">
                    <OrderSim />
                  </div>
                </div>
              )}
            </section>

            <section className="shell grid gap-x-16 gap-y-10 py-20 md:py-32 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
              <h2 className={`${H2} lg:sticky lg:top-28 lg:self-start`}>How it works</h2>
              <div className="grid gap-10">
                {project.decisions.map((item) => (
                  <div key={item.title}>
                    <h3 className="text-[1.45rem]">{item.title}</h3>
                    <p className="mt-2 max-w-[60ch] text-lg">{item.text}</p>
                  </div>
                ))}
              </div>
            </section>

            {project.slug === "byway" && (
              <section className="shell pb-20 md:pb-32">
                <h2 className={H2}>Who can do what</h2>
                <p className="mt-4 max-w-[56ch] text-lg">Taken from the rules on the API itself. Even an admin has no cart.</p>
                <table className="mt-8 w-full text-left">
                  <thead>
                    <tr className="align-bottom">
                      <th scope="col" className="py-4 pr-3 font-semibold text-muted">Action</th>
                      {["Guest", "Learner", "Admin"].map((role) => (
                        <th key={role} scope="col" className="w-[17%] px-1 py-4 text-center font-semibold text-muted">
                          {role}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {bywayRules.map((rule) => (
                      <tr key={rule.route} className="border-t border-ink/15">
                        <th scope="row" className="py-4 pr-3 font-bold">
                          {rule.action}
                          <span className="block text-[0.9375rem] font-normal break-words text-muted">{rule.route}</span>
                        </th>
                        {[rule.guest, rule.user, rule.admin].map((ok, i) => (
                          <td key={i} className="px-1 py-4 text-center">
                            <span className={`inline-block rounded-xl px-2.5 py-1.5 font-bold sm:px-4 ${ok ? "bg-leaf text-white" : "text-muted"}`}>
                              {ok ? "Yes" : "No"}
                            </span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {project.slug === "vertex" && (
              <section className="shell pb-20 md:pb-32">
                <h2 className={H2}>Answers from the live search</h2>
                <ul className="mt-8">
                  {vertexHits.map((hit) => (
                    <li key={hit.query} className="grid grid-cols-[6.5rem_1fr] items-center gap-x-5 border-t border-ink/15 py-6 md:grid-cols-[12rem_9rem_1fr]">
                      <span className="col-span-2 text-lg font-semibold text-muted md:col-span-1">{hit.query}</span>
                      <span className="toy text-[clamp(2.2rem,4vw,3.4rem)] text-brick">{hit.time}</span>
                      <span>
                        <span className="block text-lg font-bold">{hit.title}</span>
                        <span className="text-muted">{hit.course}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {shot && (
              <section className={`shell grid items-end gap-6 pb-20 md:pb-32 ${shot.extra ? "grid-cols-[minmax(0,7fr)_minmax(0,3fr)] md:gap-10" : ""}`}>
                {shot.extra && <Image src={shot.extra.src} alt={shot.extra.alt} className="shot rise" sizes="(min-width: 768px) 60vw, 65vw" />}
                <Image
                  src={shot.phone.src}
                  alt={shot.phone.alt}
                  className={`shot rise ${shot.extra ? "" : "mx-auto max-w-sm"}`}
                  sizes="(min-width: 768px) 28vw, 80vw"
                />
              </section>
            )}

            <Link href={`/work/${next.slug}`} className="group relative block overflow-hidden bg-sea">
              <Image
                src={townShots[next.slug]}
                alt=""
                sizes="100vw"
                className="h-[clamp(18rem,52svh,32rem)] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <span className="absolute inset-x-0 bottom-6">
                <span className="shell flex">
                  <span className="btn btn-plain toy text-2xl">Next: {next.name}</span>
                </span>
              </span>
            </Link>
          </main>
          <footer className="bg-ink py-20 text-white compact:pb-36 roomy:py-28">
            <div className="shell">
              <Contact title="Want to talk about it?" />
            </div>
          </footer>
        </div>
      </ViewTransition>
    </>
  );
}
