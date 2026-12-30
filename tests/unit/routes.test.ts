// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET as openProject } from "../../app/go/[project]/route";
import { RESUME_PATH } from "../../app/lib/resume";
import { trackServerEvent } from "../../app/lib/track";
import { PROJECTS } from "../../app/projects";
import { GET as downloadResume } from "../../app/resume/download/route";
import { GET as openResume } from "../../app/resume/open/route";

vi.mock("../../app/lib/track", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../app/lib/track")>()),
  trackServerEvent: vi.fn(),
}));

const request = new Request("http://localhost/");
const go = (project: string) => openProject(request, { params: Promise.resolve({ project }) });

beforeEach(() => {
  vi.mocked(trackServerEvent).mockClear();
});

describe("/go/<slug>", () => {
  it.each(PROJECTS.filter((p) => p.link))("counts $slug and redirects to it", async (project) => {
    const response = await go(project.slug);
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe(project.link);
    expect(trackServerEvent).toHaveBeenCalledExactlyOnceWith(request, "Project opened", {
      project: project.title,
    });
  });

  it.each([
    ["an unknown slug", "nope"],
    ["an external URL, so it is not an open redirect", "https://evil.example"],
    ...PROJECTS.filter((p) => !p.link).map((p) => [`${p.title}, which has no link yet`, p.slug]),
  ])("sends %s home without counting it", async (_, slug) => {
    const response = await go(slug);
    expect(response.headers.get("location")).toBe("/");
    expect(trackServerEvent).not.toHaveBeenCalled();
  });
});

describe("/resume", () => {
  it.each([
    ["download", downloadResume, "Resume downloaded"],
    ["open", openResume, "Resume opened"],
  ])("/%s counts the visit and redirects to the PDF", (_, handler, event) => {
    const response = handler(request);
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe(RESUME_PATH);
    expect(trackServerEvent).toHaveBeenCalledExactlyOnceWith(request, event);
  });
});
