# Amr Mohamed, portfolio

A small 3D town where every building is a project. Next.js, React, Tailwind CSS and three.js.

```
npm install
npm run dev      # http://localhost:3200
npm run build
```

## Where to change things

| What | Where |
| --- | --- |
| All text, projects, links, skills, experience | `src/content/site.ts` |
| Project screenshots | `src/assets/`, connected in `src/content/shots.ts` |
| Page colours and fonts | the `@theme` block at the top of `src/app/globals.css` |
| Town colours | the list `C` in `src/world/kit.ts` |
| Buildings, trees, robot, van | `src/world/town.ts` |
| Camera position for each section | `SHOTS` in `src/world/world.ts` |
| Navbar, its links and the little van | `src/components/header.tsx`, `nav-van.tsx` |
| Phone design: scenes, bottom bar, details sheet | `src/components/phone/` |
| Tools shown first on phones | `topTools` in `src/content/site.ts` |
| Order of the home page sections | `src/app/page.tsx` |
| Project pages | `src/app/work/[slug]/page.tsx` |
| Pictures shown where 3D cannot run | `src/assets/town/` |
| Link preview picture | `src/app/opengraph-image.jpg` |
| CV | replace `public/Amr-Mohamed-CV.pdf` |

## Publishing

On Vercel the link preview works by itself. With your own domain, set `NEXT_PUBLIC_SITE_URL` to it.
