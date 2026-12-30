// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

// Stands in for Next's after(): holds the callbacks so a test can run them
const { pending } = vi.hoisted(() => ({ pending: [] as (() => Promise<void>)[] }));
vi.mock("next/server", () => ({ after: (task: () => Promise<void>) => pending.push(task) }));

// The website ID is read when the module loads, so load a fresh copy for each test
async function loadTrack(websiteId: string) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_UMAMI_WEBSITE_ID", websiteId);
  return import("../../app/lib/track");
}

// Nothing here reaches the network: every test that sends an event uses this fake fetch
function mockFetch(implementation = async () => new Response()) {
  const fetchMock = vi.fn<typeof fetch>(implementation);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const makeRequest = (headers: Record<string, string> = {}) =>
  new Request("http://internal:8080/go/hotel-analysis?secret=1", { headers });

beforeEach(() => {
  pending.length = 0;
});

describe("trackServerEvent", () => {
  it("does nothing when no website ID is set", async () => {
    const { trackServerEvent } = await loadTrack("");
    trackServerEvent(makeRequest(), "Resume opened");
    expect(pending).toHaveLength(0);
  });

  it("waits until after the response to send anything", async () => {
    const fetchMock = mockFetch();
    const { trackServerEvent } = await loadTrack("site-1");
    trackServerEvent(makeRequest(), "Resume opened");
    expect(fetchMock).not.toHaveBeenCalled();
    await pending[0]();
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("sends the event with the visitor's details", async () => {
    const fetchMock = mockFetch();
    const { trackServerEvent } = await loadTrack("site-1");
    trackServerEvent(
      makeRequest({
        "user-agent": "TestBrowser/1.0",
        "x-forwarded-for": "203.0.113.7",
        "x-forwarded-host": "example.com",
        referer: "https://example.com/",
        "accept-language": "en-US,en;q=0.9",
      }),
      "Project opened",
      { project: "Hotel Analysis" },
    );
    await pending[0]();

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://cloud.umami.is/api/send");
    expect(init).toMatchObject({
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "TestBrowser/1.0",
        "X-Forwarded-For": "203.0.113.7",
      },
    });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.parse(String(init?.body))).toEqual({
      type: "event",
      payload: {
        website: "site-1",
        hostname: "example.com",
        url: "/go/hotel-analysis", // path only: no query string, no internal host
        referrer: "https://example.com/",
        language: "en-US",
        name: "Project opened",
        data: { project: "Hotel Analysis" },
      },
    });
  });

  it("copes with a request that has no headers", async () => {
    const fetchMock = mockFetch();
    const { trackServerEvent } = await loadTrack("site-1");
    trackServerEvent(makeRequest(), "Resume opened");
    await pending[0]();

    const init = fetchMock.mock.calls[0][1];
    expect(init?.headers).not.toHaveProperty("X-Forwarded-For");
    expect(JSON.parse(String(init?.body)).payload).toMatchObject({
      hostname: "",
      referrer: "",
      language: "",
    });
  });

  it("falls back to the host header when there is no proxy", async () => {
    const fetchMock = mockFetch();
    const { trackServerEvent } = await loadTrack("site-1");
    trackServerEvent(makeRequest({ host: "localhost:3000" }), "Resume opened");
    await pending[0]();
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body)).payload.hostname).toBe("localhost:3000");
  });

  it("swallows errors when Umami is down", async () => {
    mockFetch(async () => {
      throw new Error("network down");
    });
    const { trackServerEvent } = await loadTrack("site-1");
    trackServerEvent(makeRequest(), "Resume opened");
    await expect(pending[0]()).resolves.toBeUndefined();
  });
});

describe("redirectTo", () => {
  it("returns an empty 302 and keeps relative paths relative", async () => {
    const { redirectTo } = await loadTrack("");
    const response = redirectTo("/somewhere");
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("/somewhere");
    expect(response.body).toBeNull();
  });
});
