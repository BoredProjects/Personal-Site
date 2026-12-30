import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ProjectCarousel from "../../app/comps/ProjectCarousel";
import { GITHUB_URL } from "../../app/lib/contact";
import { PROJECTS, type Project } from "../../app/projects";

const original = [...PROJECTS];

/** Swaps the project list for one test; the component reads the same array. */
const setProjects = (projects: Project[]) => PROJECTS.splice(0, PROJECTS.length, ...projects);

const makeProject = (n: number, extra: Partial<Project> = {}): Project => ({
  slug: `project-${n}`,
  title: `Project ${n}`,
  desc: `Description ${n}`,
  image: `/image-${n}.png`,
  link: `https://example.com/${n}`,
  ...extra,
});

const activeCard = () => document.querySelector<HTMLAnchorElement>(".project-card--active")!;
const activeTitle = () => activeCard().querySelector("h3")!.textContent;
const cardFor = (title: string) => screen.getByRole("heading", { name: title }).closest("a")!;

afterEach(() => {
  setProjects(original);
});

describe("ProjectCarousel", () => {
  it("starts on the first project with one card on each side", () => {
    setProjects([1, 2, 3, 4, 5].map((n) => makeProject(n)));
    render(<ProjectCarousel />);
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Project 5",
      "Project 1",
      "Project 2",
    ]);
    expect(activeTitle()).toBe("Project 1");
  });

  it("moves with the arrows and wraps around at both ends", async () => {
    setProjects([1, 2, 3].map((n) => makeProject(n)));
    render(<ProjectCarousel />);
    const next = screen.getByRole("button", { name: "Next project" });
    const previous = screen.getByRole("button", { name: "Previous project" });

    await userEvent.click(previous);
    expect(activeTitle()).toBe("Project 3");
    await userEvent.click(next);
    expect(activeTitle()).toBe("Project 1");
    await userEvent.click(next);
    expect(activeTitle()).toBe("Project 2");
  });

  it("jumps to a project from its dot", async () => {
    setProjects([1, 2, 3].map((n) => makeProject(n)));
    render(<ProjectCarousel />);
    expect(screen.getAllByRole("button", { name: /go to project/i })).toHaveLength(3);
    const dot = screen.getByRole("button", { name: "Go to project 3" });
    await userEvent.click(dot);
    expect(activeTitle()).toBe("Project 3");
    expect(dot).toHaveClass("carousel-dot--active");
  });

  it("opens the middle card through /go/<slug> in a new tab", () => {
    setProjects([1, 2, 3].map((n) => makeProject(n)));
    render(<ProjectCarousel />);
    expect(activeCard()).toHaveAttribute("href", "/go/project-1");
    expect(activeCard()).toHaveAttribute("target", "_blank");
    expect(activeCard()).toHaveAttribute("rel", "noopener noreferrer");
    // fireEvent returns false when the click's default action was prevented
    expect(fireEvent.click(activeCard())).toBe(true);
  });

  it.each([
    ["right", "Project 2"],
    ["left", "Project 3"],
  ])("brings the %s card to the middle instead of opening it", (_, title) => {
    setProjects([1, 2, 3].map((n) => makeProject(n)));
    render(<ProjectCarousel />);
    expect(fireEvent.click(cardFor(title))).toBe(false);
    expect(activeTitle()).toBe(title);
  });

  it("does not open a project that has no link yet", () => {
    setProjects([makeProject(1, { link: "" }), makeProject(2), makeProject(3)]);
    render(<ProjectCarousel />);
    expect(activeCard()).not.toHaveAttribute("href");
    expect(fireEvent.click(activeCard())).toBe(false);
    expect(activeTitle()).toBe("Project 1");
  });

  it("shows the code link only when the middle project has one", async () => {
    setProjects([
      makeProject(1, { code: "https://github.com/example/one" }),
      makeProject(2),
      makeProject(3),
    ]);
    render(<ProjectCarousel />);
    const link = screen.getByRole("link", { name: /view code on github/i });
    expect(link).toHaveAttribute("href", "https://github.com/example/one");
    expect(link).toHaveAttribute("data-umami-event-project", "Project 1");

    await userEvent.click(screen.getByRole("button", { name: "Next project" }));
    expect(screen.queryByRole("link", { name: /view code on github/i })).not.toBeInTheDocument();
  });

  it("points to GitHub for the public versions", () => {
    render(<ProjectCarousel />);
    const link = screen.getByRole("link", { name: "GitHub" });
    expect(link).toHaveAttribute("href", GITHUB_URL);
    expect(link).toHaveAttribute("data-umami-event-type", "GitHub");
    expect(link.parentElement).toHaveTextContent("Check GitHub for the public versions!");
  });

  it("gives project images alt text", () => {
    setProjects([1, 2, 3].map((n) => makeProject(n)));
    render(<ProjectCarousel />);
    expect(screen.getByAltText("Project 1")).toHaveAttribute("src", "/image-1.png");
  });

  it("says 'View Project' only on projects that have a link", () => {
    setProjects([makeProject(1, { link: "" }), makeProject(2), makeProject(3)]);
    render(<ProjectCarousel />);
    expect(activeCard()).not.toHaveTextContent("View Project");
    expect(cardFor("Project 2")).toHaveTextContent("View Project");
  });

  it("shows only the title and description when a project has no image or link", () => {
    setProjects([makeProject(1, { image: "", link: "" }), makeProject(2), makeProject(3)]);
    render(<ProjectCarousel />);
    expect(activeCard().querySelector(".card-body")).toHaveTextContent(/^Project 1Description 1$/);
    expect(activeCard()).not.toHaveTextContent("Add image URL");
  });
});

describe("ProjectCarousel with few projects", () => {
  const titles = () => screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);

  it("shows two projects once each, with an empty slot keeping the active one centered", async () => {
    const consoleError = vi.spyOn(console, "error"); // React warns here about duplicate keys
    setProjects([makeProject(1), makeProject(2)]);
    const { container } = render(<ProjectCarousel />);
    const track = container.querySelector(".carousel-track")!;

    expect(titles()).toEqual(["Project 1", "Project 2"]);
    expect(activeTitle()).toBe("Project 1");
    expect(track.firstElementChild).toHaveClass("project-card-spacer");

    await userEvent.click(screen.getByRole("button", { name: "Next project" }));
    expect(titles()).toEqual(["Project 1", "Project 2"]);
    expect(activeTitle()).toBe("Project 2");
    expect(track.lastElementChild).toHaveClass("project-card-spacer");

    await userEvent.click(screen.getByRole("button", { name: "Next project" }));
    expect(activeTitle()).toBe("Project 1");
    expect(consoleError).not.toHaveBeenCalled();
  });

  it("shows a single project once", () => {
    setProjects([makeProject(1)]);
    const { container } = render(<ProjectCarousel />);
    expect(titles()).toEqual(["Project 1"]);
    expect(container.querySelector(".project-card-spacer")).toBeNull();
  });
});
