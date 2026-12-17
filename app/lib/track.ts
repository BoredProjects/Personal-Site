import { after } from "next/server";

const WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const UMAMI_SEND_URL = "https://cloud.umami.is/api/send";

/**
 * Records an event in Umami from the server, so ad blockers can't stop it.
 * It runs after the response is sent, so the visitor's redirect isn't slowed down.
 * Does nothing when NEXT_PUBLIC_UMAMI_WEBSITE_ID isn't set.
 */
export function trackServerEvent(
  request: Request,
  name: string,
  data?: Record<string, string>,
) {
  if (!WEBSITE_ID) return;

  const headers = request.headers;
  const userAgent = headers.get("user-agent") ?? "";
  const forwardedFor = headers.get("x-forwarded-for");

  const payload = {
    website: WEBSITE_ID,
    hostname: headers.get("x-forwarded-host") ?? headers.get("host") ?? "",
    url: new URL(request.url).pathname,
    referrer: headers.get("referer") ?? "",
    language: headers.get("accept-language")?.split(",")[0] ?? "",
    name,
    data,
  };

  after(async () => {
    try {
      await fetch(UMAMI_SEND_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Umami uses these to tell visitors apart and to filter out bots
          "User-Agent": userAgent,
          ...(forwardedFor ? { "X-Forwarded-For": forwardedFor } : {}),
        },
        body: JSON.stringify({ type: "event", payload }),
        signal: AbortSignal.timeout(3000),
      });
    } catch {
      // Analytics must never break the redirect
    }
  });
}

/** A redirect to a path on this site; relative so it works behind Railway's proxy. */
export function redirectTo(location: string) {
  return new Response(null, { status: 302, headers: { Location: location } });
}
