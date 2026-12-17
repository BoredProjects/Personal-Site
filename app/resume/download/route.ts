import { RESUME_PATH } from "../../lib/resume";
import { redirectTo, trackServerEvent } from "../../lib/track";

// Counts a resume download, then serves the PDF.
export function GET(request: Request) {
  trackServerEvent(request, "Resume downloaded");
  return redirectTo(RESUME_PATH);
}
