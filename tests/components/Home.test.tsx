import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import PageContent from "../../app/comps/PageContent";
import ResumeViewer from "../../app/comps/ResumeViewer";
import { RESUME_PATH } from "../../app/lib/resume";
import Home from "../../app/page";
import { SECTIONS } from "../../app/sections";

const open = (kind: "projects" | "resume") =>
  userEvent.click(screen.getByRole("button", { name: SECTIONS.find((s) => s.kind === kind)!.title }));

describe("Home", () => {
  it("opens on the first section", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { name: SECTIONS[0].title })).toBeInTheDocument();
  });

  it.each(SECTIONS.filter((s) => s.kind === "text"))("shows the $title text", async ({ title, desc }) => {
    const { container } = render(<Home />);
    await userEvent.click(screen.getByRole("button", { name: title }));
    expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    expect(container.querySelector(".page-body-content p")!.textContent).toBe(desc);
  });

  it("switches to the project carousel, the resume, and back", async () => {
    render(<Home />);
    await open("projects");
    expect(screen.getByRole("button", { name: "Next project" })).toBeInTheDocument();
    await open("resume");
    expect(screen.queryByRole("button", { name: "Next project" })).not.toBeInTheDocument();
    expect(screen.getByLabelText("Resume")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: SECTIONS[0].title }));
    expect(screen.queryByLabelText("Resume")).not.toBeInTheDocument();
  });

  it("removes its mouse listeners when it goes away", () => {
    const added = vi.spyOn(document, "addEventListener");
    const removed = vi.spyOn(document, "removeEventListener");
    const { unmount } = render(<Home />);
    const ours = added.mock.calls.filter(([type]) => ["pointermove", "pointerdown"].includes(type));
    expect(ours).toHaveLength(2);
    unmount();
    for (const [type, listener] of ours) expect(removed).toHaveBeenCalledWith(type, listener);
  });

  it("moves the menu's marker to the section you open", async () => {
    render(<Home />);
    const [first, second] = SECTIONS.map((s) => screen.getByRole("button", { name: s.title }));
    expect(first).toHaveAttribute("aria-current", "true");
    await userEvent.click(second);
    expect(first).not.toHaveAttribute("aria-current");
    expect(second).toHaveAttribute("aria-current", "true");
  });
});

describe("PageContent", () => {
  it("keeps the blank lines between paragraphs", () => {
    const { container } = render(<PageContent title="Title" desc={"One\n\nTwo"} />);
    expect(container.querySelector("p")!.textContent).toBe("One\n\nTwo");
    expect(container.querySelector(".page-body-content")).toHaveStyle({ whiteSpace: "pre-line" });
  });
});

describe("ResumeViewer", () => {
  it("embeds the PDF, with a fallback link for browsers that can't show it", () => {
    render(<ResumeViewer />);
    const viewer = screen.getByLabelText("Resume");
    expect(viewer.getAttribute("data")?.split("#")[0]).toBe(RESUME_PATH);
    expect(viewer).toHaveAttribute("type", "application/pdf");
    expect(viewer.querySelector("a")).toHaveAttribute("href", "/resume/open");
  });

  it("downloads through the counted route, under the real file name", () => {
    render(<ResumeViewer />);
    const link = screen.getByRole("link", { name: /download resume/i });
    expect(link).toHaveAttribute("href", "/resume/download");
    expect(link).toHaveAttribute("download", path.posix.basename(RESUME_PATH));
  });
});
