// @vitest-environment node
// Catches typos in the files you edit by hand: projects, sections, contact links, resume.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTACT_LINKS } from "../../app/lib/contact";
import { RESUME_PATH } from "../../app/lib/resume";
import { PROJECTS } from "../../app/projects";
import { SECTIONS } from "../../app/sections";

const inPublic = (file: string) => path.join(process.cwd(), "public", file);

describe("projects", () => {
  it("have unique slugs", () => {
    const slugs = PROJECTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  describe.each(PROJECTS)("$title", (project) => {
    it("has a slug that is safe in a URL", () => {
      expect(project.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    });

    it("has a title and a description", () => {
      expect(project.title.trim()).not.toBe("");
      expect(project.desc.trim()).not.toBe("");
    });

    it("has links that are blank or https", () => {
      for (const link of [project.link, project.code]) {
        if (link) expect(new URL(link).protocol).toBe("https:");
      }
    });

    it("has an image that is blank, remote, or present in public/", () => {
      if (project.image.startsWith("/")) {
        expect(existsSync(inPublic(project.image))).toBe(true);
      } else if (project.image) {
        expect(new URL(project.image).protocol).toBe("https:");
      }
    });
  });
});

describe("sections", () => {
  it("have unique titles, which are used as React keys", () => {
    const titles = SECTIONS.map((s) => s.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("have text whenever they are text sections", () => {
    for (const section of SECTIONS.filter((s) => s.kind === "text")) {
      expect(section.desc?.trim(), section.title).toBeTruthy();
    }
  });

  it("include exactly one projects section and one resume section", () => {
    expect(SECTIONS.filter((s) => s.kind === "projects")).toHaveLength(1);
    expect(SECTIONS.filter((s) => s.kind === "resume")).toHaveLength(1);
  });
});

describe("contact links", () => {
  it.each(CONTACT_LINKS)("$label is an https or mailto link", ({ href }) => {
    expect(["https:", "mailto:"]).toContain(new URL(href).protocol);
  });
});

describe("resume", () => {
  it("exists in public/ and is a PDF", () => {
    expect(readFileSync(inPublic(RESUME_PATH)).subarray(0, 5).toString()).toBe("%PDF-");
  });
});
