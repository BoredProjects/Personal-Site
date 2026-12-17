import { RESUME_PATH } from "../../lib/resume";
import { redirectTo, trackServerEvent } from "../../lib/track";

// Counts the resume being opened in a new tab (phones), then serves the PDF.
export function GET(request: Request) {
  trackServerEvent(request, "Resume opened");
  return redirectTo(RESUME_PATH);
}
