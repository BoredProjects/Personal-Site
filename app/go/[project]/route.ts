import { PROJECTS } from "../../projects";
import { redirectTo, trackServerEvent } from "../../lib/track";

// Counts a click on a project card, then sends the visitor to the project.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ project: string }> },
) {
  const { project: slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug && p.link);

  if (!project) return redirectTo("/");

  trackServerEvent(request, "Project opened", { project: project.title });
  return redirectTo(project.link);
}
