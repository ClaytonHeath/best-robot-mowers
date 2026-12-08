import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sitemap, { type SitemapItem } from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

const ROOT = dirname(fileURLToPath(import.meta.url));
const SITE = "https://www.bestlawnrobots.com";

type SitemapItemWithImages = SitemapItem & {
  img?: { url: string; title?: string }[];
};

function dealsLastmod(): string {
  try {
    const raw = JSON.parse(readFileSync(join(ROOT, "src/data/price-history.json"), "utf8")) as {
      asOf?: string;
    };
    if (raw.asOf && /^\d{4}-\d{2}-\d{2}$/.test(raw.asOf)) return `${raw.asOf}T00:00:00.000Z`;
  } catch {
    // Fall through to the page file when the snapshot is missing.
  }
  return isoFromFile("src/pages/deals.astro");
}

function isoFromFile(relPath: string): string {
  return statSync(join(ROOT, relPath)).mtime.toISOString();
}

function isoFromUpdated(updated: string | undefined, filePath: string): string {
  if (updated) {
    const parsed = new Date(/T/.test(updated) ? updated : `${updated}T00:00:00.000Z`);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return statSync(filePath).mtime.toISOString();
}

function frontmatterField(raw: string, key: string): string | undefined {
  return raw.match(new RegExp(`^${key}:\\s*(.+)$`, "m"))?.[1]?.trim();
}

function listingSitemapMeta(): Map<string, { lastmod: string; image?: string; title?: string }> {
  const dir = join(ROOT, "src/content/listings");
  const bySlug = new Map<string, { lastmod: string; image?: string; title?: string }>();
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".md")) continue;
    const filePath = join(dir, name);
    const raw = readFileSync(filePath, "utf8");
    if (frontmatterField(raw, "status") !== "published") continue;
    const slug = frontmatterField(raw, "slug");
    if (!slug) continue;
    const image = frontmatterField(raw, "image");
    bySlug.set(slug, {
      lastmod: isoFromUpdated(frontmatterField(raw, "updated"), filePath),
      title: frontmatterField(raw, "title"),
      image: image || undefined,
    });
  }
  return bySlug;
}

const listings = listingSitemapMeta();

function guideSitemapMeta(): Map<string, string> {
  const dir = join(ROOT, "src/content/guides");
  const bySlug = new Map<string, string>();
  let names: string[] = [];
  try {
    names = readdirSync(dir);
  } catch {
    return bySlug;
  }
  for (const name of names) {
    if (!name.endsWith(".md")) continue;
    const filePath = join(dir, name);
    const raw = readFileSync(filePath, "utf8");
    if (frontmatterField(raw, "status") !== "published") continue;
    const slug = frontmatterField(raw, "slug");
    if (!slug) continue;
    bySlug.set(slug, isoFromUpdated(frontmatterField(raw, "updated"), filePath));
  }
  return bySlug;
}

const guides = guideSitemapMeta();
const guidesIndexLastmod = [...guides.values()].sort().at(-1) ?? isoFromFile("src/pages/guides/index.astro");

export default defineConfig({
  site: SITE,
  base: "/",
  trailingSlash: "always",
  integrations: [
    sitemap({
      serialize(item): SitemapItem {
        const out: SitemapItemWithImages = { ...item };
        const pathname = new URL(item.url).pathname;
        const listingMatch = pathname.match(/^\/mowers\/([^/]+)\/$/);
        if (listingMatch) {
          const listing = listings.get(listingMatch[1]);
          if (listing) {
            out.lastmod = listing.lastmod;
            if (listing.image) {
              const imagePath = listing.image.startsWith("/") ? listing.image : `/${listing.image}`;
              out.img = [
                {
                  url: listing.image.startsWith("http") ? listing.image : `${SITE}${imagePath}`,
                  title: listing.title,
                },
              ];
            }
            return out;
          }
        }
        if (pathname === "/") {
          out.lastmod = isoFromFile("src/pages/index.astro");
          return out;
        }
        if (pathname === "/about/") {
          out.lastmod = isoFromFile("src/pages/about.astro");
          return out;
        }
        if (pathname === "/deals/") {
          out.lastmod = dealsLastmod();
          return out;
        }
        if (pathname === "/finder/") {
          out.lastmod = isoFromFile("src/pages/finder.astro");
          return out;
        }
        if (pathname === "/guides/") {
          out.lastmod = guidesIndexLastmod;
          return out;
        }
        const guideMatch = pathname.match(/^\/guides\/([^/]+)\/$/);
        if (guideMatch) {
          const lastmod = guides.get(guideMatch[1]);
          if (lastmod) out.lastmod = lastmod;
          return out;
        }
        if (pathname === "/wire-free/") {
          out.lastmod = isoFromFile("src/pages/wire-free.astro");
          return out;
        }
        if (pathname === "/best-robotic-lawn-mowers-2026/") {
          out.lastmod = isoFromFile("src/content/hubs/best-robotic-lawn-mowers-2026.md");
          return out;
        }
        if (pathname === "/best-robot-mower-for-hills/") {
          out.lastmod = isoFromFile("src/content/hubs/best-robot-mower-for-hills.md");
          return out;
        }
        if (pathname === "/best-robot-mower-for-1-acre/") {
          out.lastmod = isoFromFile("src/content/hubs/best-robot-mower-for-1-acre.md");
          return out;
        }
        return out;
      },
    }),
  ],
});
