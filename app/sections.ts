export type SectionKind = "text" | "projects" | "resume";

export interface Section {
  title: string;
  kind: SectionKind;
  desc?: string;
}

export const SECTIONS: Section[] = [
  {
    title: "About Me",
    kind: "text",
    desc:
      "In my free time, you can often find me either planning my next outdoor adventure or playing games with friends. Some of my recent trips include exploring the Garden of the Gods in Colorado, which was an unforgettable experience. I also like to set aside time to practice new technologies that can make my day-to-day life easier. When I’m relaxing at home, I enjoy diving into games like Kenshi and Hearts of Iron, which let me relax or sometimes mod them for custom adventures.",
  },
  {
    title: "Experience",
    kind: "text",
    desc:
      "I'm a full stack developer who builds the software a business runs on: databases, data pipelines, APIs, and the dashboards that make the data useful. I work with JavaScript, TypeScript, Python, React, Node.js, and PostgreSQL.\n\n" +
      "At TexPower (2022 to 2025), I was the founding engineer. I architected the company's first PostgreSQL database and migrated lab data out of scattered Excel files into one searchable system of record. I built a bulk CSV load pipeline in Node.js and Express, with validation and error handling, that processed thousands of files a day. I also wrote REST APIs and a Django app for pulling records back out, and built React and Chart.js dashboards that let scientists compare results across experiments, all deployed on Google Cloud.\n\n" +
      "I also designed and delivered TexPower's internal ERP in Microsoft Power Apps and Power Automate, which 30 people used for purchasing, shipping, and inventory transactions, replacing manual recordkeeping. I built chemical inventory tracking with lot traceability, so contaminated material could be traced to every production batch it went into, and tracked raw material prices across commodity markets like the Shanghai Metals Market to support purchasing decisions. Before building, I mapped each purchasing and inventory process with the people who ran it, then set up approval and update workflows so records moved through every step the same way. I'm now focused on Oracle Fusion Cloud ERP and SCM technical consulting, specifically data conversion, integrations, and enterprise reporting.\n\n" +
      "Before that, I spent nearly four years at CoderKids as Lead Curriculum Developer and Instructor, creating training material used by 15+ staff and 300+ students. Teaching is where I got comfortable explaining technical systems to people who don't work in them every day, which carries straight into gathering requirements, writing documentation, and training end users.",
  },
  { title: "Stuff I've Been Working On", kind: "projects" },
  { title: "Resume", kind: "resume" },
];
