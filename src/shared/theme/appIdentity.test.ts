import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// App identity assets (icons, manifest, link-preview card) live in public/ and index.html.
// Their colors come from the theme tokens, so this test keeps them in step.
const root = resolve(__dirname, "../../..");
const indexHtml = readFileSync(resolve(root, "index.html"), "utf8");
const manifest = JSON.parse(readFileSync(resolve(root, "public/manifest.json"), "utf8")) as {
  theme_color: string;
  background_color: string;
  icons: { src: string }[];
};

function backgroundHex(mode: "light" | "dark"): string {
  const file = resolve(root, `src/shared/theme/tokens/${mode}.tokens.json`);
  const tokens = JSON.parse(readFileSync(file, "utf8")) as {
    color: { background: { $value: { hex: string } } };
  };
  return tokens.color.background.$value.hex;
}

function attr(pattern: RegExp): string[] {
  return [...indexHtml.matchAll(pattern)].map((m) => m[1]);
}

describe("app identity assets", () => {
  it("should point every icon, manifest and og:image link at a file in public when index.html is served", () => {
    const hrefs = attr(/<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*href="\/([^"]+)"/g);
    const ogImage = attr(/property="og:image" content="https:\/\/[^/]+\/([^"]+)"/g);
    const manifestIcons = manifest.icons.map((icon) => icon.src.replace(/^\//, ""));
    const files = [...hrefs, ...ogImage, ...manifestIcons];
    expect(files).toEqual(
      expect.arrayContaining([
        "favicon.ico",
        "favicon.svg",
        "apple-touch-icon.png",
        "manifest.json",
        "og-image.png",
        "icon-192.png",
        "icon-512.png",
      ])
    );
    for (const file of files) expect(existsSync(resolve(root, "public", file)), file).toBe(true);
  });

  it("should carry the link-preview tags statically when a scraper reads index.html", () => {
    for (const tag of [
      "og:type",
      "og:site_name",
      "og:title",
      "og:description",
      "og:url",
      "og:image:alt",
    ]) {
      expect(indexHtml).toContain(`property="${tag}"`);
    }
    expect(indexHtml).toContain('name="twitter:card" content="summary_large_image"');
  });

  it("should use the theme background colors when the browser tints its toolbar", () => {
    expect(manifest.theme_color).toBe(backgroundHex("light"));
    expect(manifest.background_color).toBe(backgroundHex("light"));
    expect(indexHtml).toContain(
      `<meta name="theme-color" content="${backgroundHex("light")}" media="(prefers-color-scheme: light)" />`
    );
    expect(indexHtml).toContain(
      `<meta name="theme-color" content="${backgroundHex("dark")}" media="(prefers-color-scheme: dark)" />`
    );
  });
});
