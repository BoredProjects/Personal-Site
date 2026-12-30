// @vitest-environment node
import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import nextConfig from "../../next.config";

vi.mock("next/script", () => ({
  default: function Script({ strategy, ...props }: ComponentProps<"script"> & { strategy?: string }) {
    return <script data-strategy={strategy} {...props} />;
  },
}));

// The website ID is read when the module loads, so load a fresh copy for each test
async function loadLayout(websiteId: string) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_UMAMI_WEBSITE_ID", websiteId);
  return import("../../app/layout");
}

describe("tracking script", () => {
  it("is left out when no website ID is set", async () => {
    const { default: RootLayout } = await loadLayout("");
    const html = renderToStaticMarkup(<RootLayout>hello</RootLayout>);
    expect(html).toContain("hello");
    expect(html).not.toContain("<script");
  });

  it("loads through this site's own domain when an ID is set", async () => {
    const { default: RootLayout } = await loadLayout("site-1");
    const html = renderToStaticMarkup(<RootLayout>hello</RootLayout>);
    expect(html).toContain('src="/_rs/script.js"');
    expect(html).toContain('data-host-url="/_rs"');
    expect(html).toContain('data-website-id="site-1"');
  });

  it("has its script and event addresses, and nothing else, forwarded to Umami", async () => {
    expect(await nextConfig.rewrites?.()).toEqual([
      { source: "/_rs/script.js", destination: "https://cloud.umami.is/script.js" },
      { source: "/_rs/api/send", destination: "https://cloud.umami.is/api/send" },
    ]);
  });
});

describe("metadata", () => {
  it("has an https base URL, and matching titles for search and link previews", async () => {
    const { metadata, viewport } = await loadLayout("");
    expect(new URL(String(metadata.metadataBase)).protocol).toBe("https:");
    expect(metadata.openGraph?.title).toBe(metadata.title);
    expect(metadata.twitter?.title).toBe(metadata.title);
    expect(metadata.description).toBeTruthy();
    expect(viewport.width).toBe("device-width");
  });
});
