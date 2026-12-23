import type { StaticImageData } from "next/image";
import bywayHome from "@/assets/byway-home.webp";
import bywayPhone from "@/assets/byway-phone.webp";
import vertexHome from "@/assets/vertex-home.webp";
import vertexPhone from "@/assets/vertex-phone.webp";
import vertexSearch from "@/assets/vertex-search.webp";
import byway from "@/assets/town/byway.webp";
import orderflow from "@/assets/town/orderflow.webp";
import vertex from "@/assets/town/vertex.webp";
import type { Slug } from "./site";

type Shot = { src: StaticImageData; alt: string };

/** Real screens of the live projects. OrderFlow shows a simulation instead. */
export const shots: Partial<Record<Slug, { main: Shot; phone: Shot; extra?: Shot }>> = {
  vertex: {
    main: { src: vertexSearch, alt: "Vertex search results for the question: how do database indexes work" },
    phone: { src: vertexPhone, alt: "Vertex search results on a phone" },
    extra: { src: vertexHome, alt: "Vertex home page with a search box" },
  },
  byway: {
    main: { src: bywayHome, alt: "Byway home page with a featured course" },
    phone: { src: bywayPhone, alt: "Byway home page on a phone" },
  },
};

/** Pictures of each building, taken from the town on the home page. */
export const townShots: Record<Slug, StaticImageData> = { orderflow, vertex, byway };
