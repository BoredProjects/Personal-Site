import path from "node:path";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Directory from "../../app/comps/Directory";
import { CONTACT_LINKS } from "../../app/lib/contact";
import { RESUME_PATH } from "../../app/lib/resume";
import { SECTIONS } from "../../app/sections";

const renderDirectory = (updateSelection = vi.fn(), current = SECTIONS[0]) =>
  render(<Directory current={current} updateSelection={updateSelection} />);

describe("Directory", () => {
  it("shows the name as the main heading", () => {
    renderDirectory();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Dean Ramirez");
  });

  it.each(SECTIONS)("marks only $title in the menu when it is open", (section) => {
    renderDirectory(vi.fn(), section);
    const marked = screen.getAllByRole("button").filter((b) => b.hasAttribute("aria-current"));
    expect(marked.map((b) => b.textContent)).toEqual([section.title]);
  });

  it("lists every section in order", () => {
    renderDirectory();
    const menu = within(screen.getByRole("navigation", { name: "Sections" }));
    expect(menu.getAllByRole("button").map((b) => b.textContent)).toEqual(SECTIONS.map((s) => s.title));
  });

  it.each(SECTIONS)("selects $title when clicked, and labels it for tracking", async (section) => {
    const updateSelection = vi.fn();
    renderDirectory(updateSelection);
    const button = screen.getByRole("button", { name: section.title });
    await userEvent.click(button);
    expect(updateSelection).toHaveBeenCalledExactlyOnceWith(section);
    expect(button).toHaveAttribute("data-umami-event", "Section viewed");
    expect(button).toHaveAttribute("data-umami-event-section", section.title);
  });

  it.each(CONTACT_LINKS)("links to $label, in a new tab unless it is an email", ({ label, href }) => {
    renderDirectory();
    const link = screen.getByRole("link", { name: label });
    expect(link).toHaveAttribute("href", href);
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveAttribute("data-umami-event-type", label);
    if (href.startsWith("mailto:")) expect(link).not.toHaveAttribute("target");
    else expect(link).toHaveAttribute("target", "_blank");
  });

  it("downloads the resume through the counted route, under the real file name", () => {
    renderDirectory();
    const link = screen.getByRole("link", { name: /download resume/i });
    expect(link).toHaveAttribute("href", "/resume/download");
    expect(link).toHaveAttribute("download", path.posix.basename(RESUME_PATH));
  });
});
