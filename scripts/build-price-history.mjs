#!/usr/bin/env node
/**
 * Build src/data/price-history.json from the git history of each listing file.
 *
 * Each commit that changes priceUsd (or a stock field, when one exists) becomes
 * one dated point. The date is the listing's `updated` frontmatter on that
 * commit, otherwise the commit author's calendar date. Sale end dates are not
 * invented. Commit authors are not recorded.
 *
 * A shallow checkout (or a walk where every file has only one commit while a
 * richer snapshot is already committed) keeps the snapshot instead of
 * overwriting it. GitHub Actions checkouts that build the site use
 * fetch-depth: 0 so this walk sees the real history.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const LISTINGS_DIR = join(ROOT, "src/content/listings");
const OUT = join(ROOT, "src/data/price-history.json");
const STOCK_KEYS = ["stock", "stockStatus", "availability", "inStock"];
const NOTE =
  "Dated price changes from the git history of each listing file. One point per priceUsd change of at least $1 (a smaller gap is the same price), or per stock-field change when the listing has one. No sale end dates.";

function git(args, { input, encoding } = {}) {
  const result = spawnSync("git", args, {
    cwd: ROOT,
    input,
    encoding,
    maxBuffer: 80 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const err = (result.stderr ?? "").toString().trim();
    throw new Error(err || `git ${args.join(" ")} failed`);
  }
  return result.stdout;
}

function gitText(args) {
  return git(args, { encoding: "utf8" });
}

function snapshotListings() {
  if (!existsSync(OUT)) return null;
  try {
    const parsed = JSON.parse(readFileSync(OUT, "utf8"));
    return parsed?.listings && typeof parsed.listings === "object" ? parsed.listings : null;
  } catch {
    return null;
  }
}

function snapshotIsRicher(listings) {
  if (!listings) return false;
  return Object.values(listings).some((entry) => Array.isArray(entry?.points) && entry.points.length > 1);
}

function keepSnapshot(reason) {
  if (!existsSync(OUT)) {
    console.error(`Price history: ${reason}, and no snapshot exists at src/data/price-history.json.`);
    process.exit(1);
  }
  console.log(`Price history: ${reason}. Leaving the committed snapshot in place.`);
}

function frontmatter(raw) {
  if (!raw.startsWith("---")) return "";
  const end = raw.indexOf("\n---", 3);
  return end === -1 ? "" : raw.slice(raw.indexOf("\n", 3) + 1, end);
}

function field(fm, key) {
  const match = fm.match(new RegExp(`^${key}:\\s*(.*)$`, "m"));
  if (!match) return undefined;
  let value = match[1].trim();
  if (!value || value === "|" || value === ">" || value === "|-" || value === ">-") return undefined;
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }
  return value;
}

function parsePrice(fm) {
  const raw = field(fm, "priceUsd");
  if (!raw || !/^[0-9]+(?:\.[0-9]+)?$/.test(raw)) return undefined;
  const price = Math.round(Number(raw) * 100) / 100;
  return Number.isFinite(price) && price > 0 ? price : undefined;
}

function parseUpdated(fm) {
  const raw = field(fm, "updated");
  const match = raw?.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : undefined;
}

function parseStock(fm) {
  for (const key of STOCK_KEYS) {
    const value = field(fm, key);
    if (value) return value;
  }
  return undefined;
}

function parseLog(file) {
  // Newest first. `--follow` rename detection walks backward, so `--reverse`
  // would attach later commits to the wrong path.
  const out = gitText(["log", "--follow", "--format=COMMIT %H %aI", "--name-only", "--", file]);
  const commits = [];
  let current = null;
  for (const line of out.split("\n")) {
    if (line.startsWith("COMMIT ")) {
      const [, hash, authored] = line.split(/\s+/, 3);
      current = { hash, authored: authored?.slice(0, 10) ?? "", path: "" };
      commits.push(current);
      continue;
    }
    if (current && line.endsWith(".md") && !current.path) current.path = line.trim();
  }
  return commits.filter((commit) => commit.hash && commit.path).reverse();
}

function catFiles(specs) {
  if (specs.length === 0) return [];
  const input = Buffer.from(specs.map((spec) => `${spec}\n`).join(""));
  const buf = git(["cat-file", "--batch"], { input });
  const texts = [];
  let offset = 0;
  while (offset < buf.length) {
    const nl = buf.indexOf(0x0a, offset);
    if (nl === -1) break;
    const header = buf.slice(offset, nl).toString("utf8");
    offset = nl + 1;
    if (header.endsWith(" missing")) {
      texts.push(null);
      continue;
    }
    const size = Number(header.split(" ").at(-1));
    if (!Number.isFinite(size)) throw new Error(`Unexpected cat-file header: ${header}`);
    texts.push(buf.slice(offset, offset + size).toString("utf8"));
    offset += size;
    if (buf[offset] === 0x0a) offset += 1;
  }
  if (texts.length !== specs.length) {
    throw new Error(`cat-file returned ${texts.length} objects for ${specs.length} requests`);
  }
  return texts;
}

function cents(price) {
  return Math.round(price * 100);
}

function sameStock(a, b) {
  return (a ?? "") === (b ?? "");
}

/** Less than $1 apart is one price: $2,599 and $2,599.99 are not a step. */
function withinDollar(a, b) {
  return Math.abs(cents(a) - cents(b)) < 100;
}

let shallow = false;
try {
  shallow = gitText(["rev-parse", "--is-shallow-repository"]).trim() === "true";
} catch {
  keepSnapshot("git history is unavailable");
  process.exit(0);
}

if (shallow) {
  keepSnapshot("git history is shallow");
  process.exit(0);
}

const files = readdirSync(LISTINGS_DIR)
  .filter((name) => name.endsWith(".md"))
  .sort()
  .map((name) => `src/content/listings/${name}`);

const jobs = [];
for (const file of files) {
  const commits = parseLog(file);
  for (const commit of commits) {
    jobs.push({ file, ...commit, spec: `${commit.hash}:${commit.path}` });
  }
}

const bodies = catFiles(jobs.map((job) => job.spec));
const byFile = new Map();
jobs.forEach((job, index) => {
  const list = byFile.get(job.file) ?? [];
  list.push({ ...job, body: bodies[index] });
  byFile.set(job.file, list);
});

const listings = {};
let stockFields = 0;
const warnings = [];

for (const file of files) {
  const revisions = byFile.get(file) ?? [];
  const headRaw = readFileSync(join(ROOT, file), "utf8");
  const headFm = frontmatter(headRaw);
  const slug = field(headFm, "slug");
  const headPrice = parsePrice(headFm);
  if (!slug || headPrice === undefined) {
    warnings.push(`${file}: missing slug or priceUsd at HEAD`);
    continue;
  }
  const head = revisions.at(-1);

  const points = [];
  let sawStock = false;
  for (const revision of revisions) {
    if (!revision.body) continue;
    const fm = frontmatter(revision.body);
    const revisionSlug = field(fm, "slug");
    if (revisionSlug && revisionSlug !== slug) continue;
    const priceUsd = parsePrice(fm);
    if (priceUsd === undefined) continue;
    const stock = parseStock(fm);
    if (stock) sawStock = true;
    const date = parseUpdated(fm) ?? revision.authored;
    if (!date) continue;
    const point = stock ? { date, priceUsd, stock } : { date, priceUsd };
    const prev = points.at(-1);
    if (prev && sameStock(prev.stock, stock) && withinDollar(prev.priceUsd, priceUsd)) {
      prev.priceUsd = priceUsd;
      continue;
    }
    points.push(point);
  }

  if (points.length === 0) {
    warnings.push(`${slug}: no price points`);
    continue;
  }
  const last = points.at(-1);
  if (cents(last.priceUsd) !== cents(headPrice)) {
    throw new Error(
      `${slug}: history ends at ${last.priceUsd} but HEAD priceUsd is ${headPrice}. Refusing to write a mismatched snapshot.`,
    );
  }
  if (sawStock) stockFields += 1;
  const checked = parseUpdated(headFm) ?? head?.authored ?? last.date;
  if (listings[slug]) warnings.push(`${slug}: duplicate slug from ${file}`);
  listings[slug] = { checked, points };
}

const commitCounts = [...byFile.values()].map((revisions) => revisions.length);
const allSingleCommit = commitCounts.length > 0 && commitCounts.every((count) => count <= 1);
if (allSingleCommit && snapshotIsRicher(snapshotListings())) {
  keepSnapshot("every listing has a single commit, so this checkout looks truncated");
  process.exit(0);
}

const slugs = Object.keys(listings).sort();
const ordered = {};
let asOf = "";
for (const slug of slugs) {
  ordered[slug] = listings[slug];
  if (listings[slug].checked > asOf) asOf = listings[slug].checked;
}

const payload = { source: "git", note: NOTE, asOf, listings: ordered };
const next = `${JSON.stringify(payload, null, 2)}\n`;
const prev = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
if (prev !== next) {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, next);
}

function comparisonHigh(high, current) {
  const highCents = cents(high);
  const currentCents = cents(current);
  if (highCents % 100 === 0 && currentCents % 100 === 99) return (highCents - 1) / 100;
  return high;
}

let deals = 0;
let single = 0;
let atHigh = 0;
for (const entry of Object.values(ordered)) {
  if (entry.points.length < 2) {
    single += 1;
    continue;
  }
  const high = entry.points.reduce((max, point) => (cents(point.priceUsd) > cents(max) ? point.priceUsd : max), 0);
  const current = entry.points.at(-1).priceUsd;
  const dropCents = cents(comparisonHigh(high, current)) - cents(current);
  if (dropCents >= 100) deals += 1;
  else atHigh += 1;
}

console.log(
  `Price history: ${slugs.length} listings, ${deals} below their recorded high, ${single} with one recorded price, ${atHigh} at their high. Newest check ${asOf}. Stock field on ${stockFields} listings. ${prev === next ? "Snapshot unchanged." : "Wrote src/data/price-history.json."}`,
);
for (const warning of warnings) console.warn(`Price history warning: ${warning}`);
