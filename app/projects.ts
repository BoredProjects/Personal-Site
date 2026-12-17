export interface Project {
  slug: string;    // used in the tracking link: /go/<slug>
  title: string;
  desc: string;
  image: string;   // URL or imported image src
  link: string;
  code?: string;   // optional GitHub repo link; shows "View code" under the carousel
}

// ── Edit your projects here ──────────────────────────────────────────────────
export const PROJECTS: Project[] = [
  {
    slug: "hotel-analysis",
    title: "Hotel Analysis",
    desc: "An analytics dashboard over 200k hotel booking records from Kaggle, built with PostgreSQL, Express.js, and React. Loads the raw data into a relational database and charts booking demand by day and month across city and resort hotels.",
    image: "/hotel-analysis.png",   // ← paste an image URL, or import and use the variable name
    link: "https://fe-hotel-technical-analysis-production.up.railway.app/",
  },{
    slug: "inventory-management",
    title: "Inventory & Supplier Management",
    desc: "An inventory and supplier management system built with Next.js, Express.js, TypeScript, and PostgreSQL. The admin back office handles inventory with low stock reorder alerts, supplier management, purchase workflows, and order tracking, with a customer-facing storefront and a guided tour on top.",
    image: '/market-place.png',
    link: 'https://marketplace-production-82c0.up.railway.app/'
  },{
    slug: "prospect-miner",
    title: "Prospect Miner",
    desc: "Pulls companies in an area that do not currently have a website. On the way!",
    image: "",
    link: ""
  }
];
// ────────────────────────────────────────────────────────────────────────────
