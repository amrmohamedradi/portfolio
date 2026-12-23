/**
 * All the words and links on the site live here.
 * Colours and fonts live in src/app/globals.css.
 */

export const profile = {
  firstName: "Amr",
  lastName: "Mohamed",
  fullName: "Amr Mohamed Abdul-Radi",
  role: "Junior full stack developer",
  intro:
    "I build web apps with ASP.NET Core and React, from the database to the last button. I also build AI agents that take over repetitive work.",
  /** Under the headline on the home page. */
  hello:
    "Junior full stack developer, working with ASP.NET Core and React. This little town runs on my projects, and every building works, so click around.",
  email: "amrmohammedradi@gmail.com",
  phone: "+20 109 842 3855",
  github: "https://github.com/amrmohamedradi",
  linkedin: "https://linkedin.com/in/amr-mohamed-abdul-radi",
  cv: "/Amr-Mohamed-CV.pdf",
};

export type Slug = "orderflow" | "vertex" | "byway";

export type Project = {
  slug: Slug;
  name: string;
  kind: string;
  summary: string;
  /** One line for phones. */
  short: string;
  highlights: string[];
  stack: string;
  links: { label: string; href: string }[];
  /** Case study page */
  overview: string;
  decisions: { title: string; text: string }[];
};

export const projects: Project[] = [
  {
    slug: "orderflow",
    name: "OrderFlow",
    kind: "Microservices order system",
    summary:
      "Three .NET services process an order through RabbitMQ. If the message broker goes down, orders are still accepted and finish by themselves later.",
    short: "Place an order. Stop RabbitMQ, and it still arrives later.",
    highlights: [
      "A saga reserves stock, sends the email, then confirms, and undoes the earlier steps if one fails",
      "Retrying a request never creates a second order",
      "One trace follows an order across four processes",
    ],
    stack: ".NET 10, RabbitMQ, MassTransit, YARP, EF Core, SQL Server, Docker, OpenTelemetry",
    links: [{ label: "Code and recording", href: "https://github.com/amrmohamedradi/OrderFlow" }],
    overview:
      "Orders, inventory and notifications each have their own service and database, behind one API gateway. No transaction spans them, so the interesting work is in what happens when something fails halfway.",
    decisions: [
      {
        title: "Save first, publish later",
        text: "The order and its message are written in one database transaction with the outbox pattern. A broker outage delays the message but cannot lose it.",
      },
      {
        title: "Never oversell",
        text: "Stock is checked and taken in a single atomic update. A test races 20 orders for 3 items to prove it.",
      },
      {
        title: "Undo what already happened",
        text: "A failed email is tried 4 times over about 45 seconds. After that the saga cancels the order and releases its stock.",
      },
      {
        title: "Safe to retry",
        text: "Sending the same idempotency key again returns the first order. If a cancel and a confirm race, only one wins and the other gets a 409.",
      },
      {
        title: "Easy to debug",
        text: "OpenTelemetry follows an order through HTTP, the outbox and RabbitMQ, and the gateway returns the trace ID with the response.",
      },
    ],
  },
  {
    slug: "vertex",
    name: "Vertex",
    kind: "Learning platform with video search",
    summary:
      "Ask a question in plain English and Vertex opens the lesson video at the second the topic is taught.",
    short: "Ask a question and land on the second it is taught.",
    highlights: [
      "Search ranks lessons and the moments inside them",
      "Accounts, saved courses and lesson progress",
      "Authors write the courses in their own Sanity Studio",
    ],
    stack: "Next.js, React, TypeScript, Tailwind CSS, Sanity, Clerk, PostHog",
    links: [
      { label: "Live site", href: "https://vertex-delta-fawn.vercel.app/" },
      { label: "Code", href: "https://github.com/amrmohamedradi/vertex" },
    ],
    overview:
      "Course videos are long, and the answer is usually one minute inside them. Vertex indexes lessons and their chapters, so a search result can take the learner to that minute.",
    decisions: [
      {
        title: "Results that point at a moment",
        text: "Videos are imported with their transcripts and chapters. A result carries the time to start from, not only the lesson it belongs to.",
      },
      {
        title: "Secrets stay on the server",
        text: "Every Sanity token and the Clerk secret key live on the server. The browser saves progress and bookmarks only through the app's own API routes.",
      },
      {
        title: "Authors do not wait for a developer",
        text: "Content lives in Sanity and is cached for 60 seconds, so an edit reaches the site within about a minute.",
      },
      {
        title: "Tested where it matters",
        text: "Search, progress and formatting have tests. Missing data is left out of the page, never filled with a placeholder.",
      },
    ],
  },
  {
    slug: "byway",
    name: "Byway",
    kind: "E-learning marketplace",
    summary:
      "A course marketplace built end to end: a React front end and the ASP.NET Core API behind it, both deployed.",
    short: "A course marketplace. Each stall is one API rule.",
    highlights: [
      "Catalogue, cart, checkout and an admin dashboard",
      "Sign in by email, Google or Facebook, with JWT and refresh tokens",
      "Tests run in GitHub Actions",
    ],
    stack: "React, TypeScript, Tailwind CSS, ASP.NET Core, EF Core, SQL Server, MediatR, xUnit",
    links: [
      { label: "Live site", href: "https://byway-lime.vercel.app/" },
      { label: "Front end code", href: "https://github.com/amrmohamedradi/Byway" },
      { label: "API code", href: "https://github.com/amrmohamedradi/Coursera" },
    ],
    overview:
      "Learners browse, fill a cart and check out. Admins manage courses, instructors and categories, and watch the numbers on a dashboard. I built both sides and the contract between them.",
    decisions: [
      {
        title: "Four layers, one direction",
        text: "The API follows Clean Architecture: API, application, domain and infrastructure. Each feature is a MediatR command or query with its own validation.",
      },
      {
        title: "Roles are checked on the API",
        text: "Hiding a button is not security. Every protected route states which role may call it, as the table on this page shows.",
      },
      {
        title: "Sessions that renew themselves",
        text: "Short access tokens are paired with refresh tokens on top of ASP.NET Core Identity.",
      },
      {
        title: "One shape for every error",
        text: "A global exception handler returns the same JSON format for every failure, so the front end handles errors in one place.",
      },
    ],
  },
];

/** Access rules written on the Byway API controllers. */
export const bywayRules = [
  { action: "Browse courses", route: "GET /api/course", guest: true, user: true, admin: true },
  { action: "Add to cart", route: "POST /api/cart/{courseId}", guest: false, user: true, admin: false },
  { action: "Check out", route: "POST /api/order/checkout", guest: false, user: true, admin: true },
  { action: "Create a course", route: "POST /api/course", guest: false, user: false, admin: true },
  { action: "Open the dashboard", route: "GET /api/dashboard", guest: false, user: false, admin: true },
];

/** Results returned by the live Vertex search. */
export const vertexHits = [
  { query: "Indexes", time: "1:31", title: "Add partial and expression indexes where they fit", course: "PostgreSQL for Developers" },
  { query: "Embeddings", time: "2:52", title: "Know what embeddings fail to capture", course: "Retrieval-Augmented Generation from Scratch" },
  { query: "Vector search", time: "4:31", title: "Fall back to keyword search when embeddings are unavailable", course: "Retrieval-Augmented Generation from Scratch" },
  { query: "useEffect", time: "6:00", title: "useEffect dependency arrays", course: "React: Components to Production" },
];

export type Place = Slug | "internship" | "agents";

export const places: { id: Place; label: string }[] = [
  { id: "orderflow", label: "OrderFlow" },
  { id: "vertex", label: "Vertex" },
  { id: "byway", label: "Byway" },
  { id: "internship", label: "Internship" },
  { id: "agents", label: "AI agents" },
];

export const stack: { group: string; items: { name: string; in: Place[] }[] }[] = [
  {
    group: "Back end",
    items: [
      { name: "C#", in: ["orderflow", "byway", "internship"] },
      { name: "ASP.NET Core", in: ["orderflow", "byway", "internship"] },
      { name: "EF Core", in: ["orderflow", "byway", "internship"] },
      { name: "MediatR", in: ["orderflow", "byway", "internship"] },
      { name: "FluentValidation", in: ["orderflow", "byway"] },
      { name: "JWT", in: ["byway", "internship"] },
      { name: "SignalR", in: [] },
      { name: "Hangfire", in: [] },
    ],
  },
  {
    group: "Front end",
    items: [
      { name: "React", in: ["vertex", "byway"] },
      { name: "TypeScript", in: ["vertex", "byway"] },
      { name: "Next.js", in: ["vertex"] },
      { name: "Tailwind CSS", in: ["vertex", "byway"] },
      { name: "Clerk", in: ["vertex"] },
      { name: "Sanity", in: ["vertex"] },
    ],
  },
  {
    group: "Data and messaging",
    items: [
      { name: "SQL Server", in: ["orderflow", "byway"] },
      { name: "RabbitMQ", in: ["orderflow"] },
      { name: "MassTransit", in: ["orderflow"] },
      { name: "Redis", in: [] },
      { name: "SQLite", in: [] },
    ],
  },
  {
    group: "Testing and delivery",
    items: [
      { name: "xUnit", in: ["orderflow", "byway"] },
      { name: "GitHub Actions", in: ["orderflow", "byway"] },
      { name: "Docker", in: ["orderflow"] },
      { name: "OpenTelemetry", in: ["orderflow"] },
      { name: "Serilog", in: ["orderflow"] },
    ],
  },
  {
    group: "Automation",
    items: [
      { name: "n8n", in: ["agents"] },
      { name: "Make", in: ["agents"] },
      { name: "Claude", in: ["agents"] },
      { name: "Telegram bots", in: ["agents"] },
    ],
  },
];

/** Shown first on phones. The full list opens with a tap. */
export const topTools = ["C#", "ASP.NET Core", "EF Core", "SQL Server", "React", "TypeScript", "Next.js", "RabbitMQ"];

export const experience = [
  {
    when: "July to October 2025",
    title: "Full stack development intern",
    where: "AZM Squad (formerly Algoriza)",
    points: [
      "Built two ASP.NET Core Web APIs from scratch with Clean Architecture, CQRS and Domain-Driven Design.",
      "Added JWT sign-in with refresh tokens and role-based access.",
      "Modelled the data, ran the migrations and tuned the queries in Entity Framework Core.",
    ],
    link: {
      label: "Internship certificate",
      href: "https://drive.google.com/file/d/1pz4vpVdT-gjV3kVBfs0vDf6gMRanpAw4/view?usp=drivesdk",
    },
  },
  {
    when: "Expected 2028",
    title: "B.Sc. in Computer Science and Information",
    where: "Assiut University, third year",
    points: [],
    link: null,
  },
];
