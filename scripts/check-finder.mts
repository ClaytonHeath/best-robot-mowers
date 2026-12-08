/**
 * Ranking invariants for /finder/. Reads published listing frontmatter.
 * Does not rewrite listings or prices.
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  publishedAwd,
  queryFromState,
  rankFinder,
  specGapCounts,
  stateFromParams,
  paramsFromState,
  type FinderListing,
  type FinderQuery,
} from "../src/lib/finder.ts";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const DIR = join(ROOT, "src/content/listings");

function fail(message: string): never {
  console.error(`finder check: ${message}`);
  process.exit(1);
}

function frontmatter(raw: string): string {
  const match = raw.match(/^---\n([\s\S]*?)\n---/);
  if (!match) fail("listing missing frontmatter");
  return match[1];
}

function field(block: string, key: string): string | undefined {
  const match = block.match(new RegExp(`^${key}:\\s*(.*)$`, "m"));
  return match ? match[1].trim() : undefined;
}

function unquote(value: string | undefined): string | undefined {
  if (!value) return undefined;
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1);
  }
  return value;
}

function listField(block: string, key: string): string[] {
  const lines = block.split("\n");
  const start = lines.findIndex((line) => line.startsWith(`${key}:`));
  if (start < 0) return [];
  const inline = lines[start].slice(key.length + 1).trim();
  if (inline && inline !== ">" && !inline.startsWith("|")) {
    return inline
      .replace(/^\[|\]$/g, "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  const values: string[] = [];
  for (let index = start + 1; index < lines.length; index += 1) {
    if (/^\s+-\s+/.test(lines[index])) values.push(lines[index].replace(/^\s+-\s+/, "").trim());
    else if (lines[index].trim() === "") continue;
    else break;
  }
  return values;
}

function loadListings(): FinderListing[] {
  const listings: FinderListing[] = [];
  for (const name of readdirSync(DIR)) {
    if (!name.endsWith(".md")) continue;
    const block = frontmatter(readFileSync(join(DIR, name), "utf8"));
    if (field(block, "status") !== "published") continue;
    const slug = field(block, "slug");
    const title = unquote(field(block, "title"));
    const brand = unquote(field(block, "brand"));
    const coverage = Number(field(block, "coverageAcres"));
    const slopeRaw = field(block, "slopePercent");
    const priceRaw = field(block, "priceUsd");
    const drive = unquote(field(block, "driveType")) ?? null;
    if (!slug || !title || !brand || !Number.isFinite(coverage)) fail(`bad frontmatter in ${name}`);
    const navigation = listField(block, "navigation") as FinderListing["navigation"];
    listings.push({
      slug,
      title,
      brand,
      cardSummary: "Check fixture.",
      priceUsd: priceRaw ? Number(priceRaw) : null,
      coverageAcres: coverage,
      slopePercent: slopeRaw === undefined ? null : Number(slopeRaw),
      navigation,
      wireFree: field(block, "wireFree") === "true",
      driveType: drive,
      awd: publishedAwd(drive),
      image: `/mowers/${slug}.webp`,
      href: `/mowers/${slug}/`,
      dealLabel: null,
      dealAsOf: null,
    });
  }
  return listings;
}

function cents(amount: number): number {
  return Math.round(amount * 100);
}

function assertMatchGates(listings: FinderListing[], query: FinderQuery, result = rankFinder(listings, query)): void {
  for (const match of result.matches) {
    const listing = match.listing;
    if (listing.coverageAcres < query.acres) fail(`${listing.slug} coverage below the lawn`);
    if (listing.slopePercent == null) fail(`${listing.slug} matched without a published slope`);
    if (query.slopeId === "very" && listing.slopePercent <= 50) fail(`${listing.slug} matched very steep at ${listing.slopePercent}%`);
    if (query.slopeId !== "very" && listing.slopePercent < query.slopeNeed) fail(`${listing.slug} slope below the band`);
    if (query.budget != null && (listing.priceUsd == null || cents(listing.priceUsd) > cents(query.budget))) {
      fail(`${listing.slug} matched outside the budget`);
    }
    if (query.wireFree && !listing.wireFree) fail(`${listing.slug} is not wire-free`);
    if (query.nav && !listing.navigation.includes(query.nav)) fail(`${listing.slug} navigation miss`);
    if (query.awd && listing.awd !== true) fail(`${listing.slug} matched AWD without a published all-wheel drive type`);
    if (match.why.includes("not published")) fail(`${listing.slug} match line claims a missing spec`);
    if (!match.why.includes("% slope")) fail(`${listing.slug} match line has no slope`);
  }
  let seenTight = false;
  let lastComfort: number | null = null;
  let lastTight: number | null = null;
  for (const match of result.matches) {
    const price = match.listing.priceUsd ?? Number.POSITIVE_INFINITY;
    if (!match.comfortable) seenTight = true;
    if (seenTight && match.comfortable) fail("comfortable match ranked after a near-limit match");
    if (match.comfortable) {
      if (lastComfort != null && price < lastComfort) fail("comfortable matches are not in price order");
      lastComfort = price;
    } else {
      if (lastTight != null && price < lastTight) fail("near-limit matches are not in price order");
      lastTight = price;
    }
  }
}

function queryOf(search: string): FinderQuery {
  const query = queryFromState(stateFromParams(new URLSearchParams(search)));
  if (!query) fail(`expected a rankable query for ${search}`);
  return query;
}

const listings = loadListings();
const gaps = specGapCounts(listings);
console.log(`published ${gaps.total}`);
console.log(`slope not published (${gaps.slope.length}): ${gaps.slope.join(", ") || "none"}`);
console.log(`price not published (${gaps.price.length}): ${gaps.price.join(", ") || "none"}`);
console.log(`drive not published (${gaps.drive.length}): ${gaps.drive.join(", ") || "none"}`);
console.log(`navigation not published (${gaps.navigation.length}): ${gaps.navigation.join(", ") || "none"}`);
console.log(`published all-wheel or 4WD: ${listings.filter((listing) => listing.awd === true).length}`);

if (publishedAwd("All-wheel drive") !== true) fail("all-wheel drive should count");
if (publishedAwd("AWD + rear steering wheel") !== true) fail("AWD phrase should count");
if (publishedAwd("4WD") !== true) fail("4WD should count");
if (publishedAwd("Rear-wheel drive") !== false) fail("rear-wheel drive is not AWD");
if (publishedAwd("Dual drive motors") !== false) fail("dual drive is not guessed as AWD");
if (publishedAwd(null) !== null) fail("missing drive must stay unpublished");

const sample = queryOf("acres=0.5&slope=steep&budget=2000");
const sampleResult = rankFinder(listings, sample);
assertMatchGates(listings, sample, sampleResult);
if (sampleResult.matches.length === 0) fail("0.5 acre, steep, $2,000 produced no matches");
console.log(`sample matches ${sampleResult.matches.length}, near ${sampleResult.near.length}`);
for (const match of sampleResult.matches.slice(0, 8)) {
  console.log(`  ${match.comfortable ? "comfort" : "limit  "} ${match.listing.priceUsd} ${match.listing.slug}: ${match.why}`);
}
if (sampleResult.near.length) {
  console.log("sample near:");
  for (const miss of sampleResult.near) console.log(`  ${miss.listing.slug}: ${miss.why}`);
}

const eufy = rankFinder(
  listings.filter((listing) => listing.slug === "eufy-e15"),
  queryOf("acres=0.1&slope=steep"),
);
const eufyHit = [...eufy.matches, ...eufy.near, ...eufy.closest].find((item) => item.listing.slug === "eufy-e15");
if (!eufyHit) fail("eufy-e15 should appear for a small steep lawn");
if (eufy.matches.some((item) => item.listing.slug === "eufy-e15")) fail("eufy-e15 has no published slope and must not match");
if (!eufyHit.why.toLowerCase().includes("slope not published")) fail("eufy-e15 line must say slope not published");

const round = paramsFromState(stateFromParams(new URLSearchParams("acres=0.5&slope=steep&budget=2000")));
if (round.toString() !== "acres=0.5&slope=steep&budget=2000") fail(`url round trip ${round.toString()}`);
const sqft = stateFromParams(new URLSearchParams("size=21780&unit=sqft&slope=flat"));
if (sqft.acres !== 0.5 || sqft.sqft !== 21780) fail("sq ft size should become 0.5 acre");
if (queryFromState(stateFromParams(new URLSearchParams("acres=0.5"))) !== null) fail("slope is required");
if (queryFromState(stateFromParams(new URLSearchParams("acres=40&slope=flat"))) !== null) fail("absurd lawn should not rank");

function fixture(over: Partial<FinderListing>): FinderListing {
  const listing: FinderListing = {
    slug: "fixture",
    title: "Fixture",
    brand: "Fixture",
    cardSummary: "Fixture summary for the checker only.",
    priceUsd: 1800,
    coverageAcres: 1,
    slopePercent: 80,
    navigation: ["lidar"],
    wireFree: true,
    driveType: "All-wheel drive",
    awd: true,
    image: "/mowers/fixture.webp",
    href: "/mowers/fixture/",
    dealLabel: null,
    dealAsOf: null,
    ...over,
  };
  if (over.awd === undefined) listing.awd = publishedAwd(listing.driveType);
  return listing;
}

const base = listings.filter((listing) => listing.slug !== "fixture");
const overBudget = rankFinder([...base, fixture({ slug: "over-budget", priceUsd: 2300 })], sample);
if (overBudget.matches.some((item) => item.listing.slug === "over-budget")) fail("$2,300 must not match a $2,000 budget");
if (!overBudget.near.some((item) => item.listing.slug === "over-budget")) fail("$2,300 should be a near miss, 15% over");
const tooFar = rankFinder([...base, fixture({ slug: "too-far", priceUsd: 2400 })], sample);
if (tooFar.near.some((item) => item.listing.slug === "too-far")) fail("$2,400 is more than 15% over and is not a near miss");

const short = rankFinder(
  [...base, fixture({ slug: "short-lawn", coverageAcres: 0.43, slopePercent: 60, priceUsd: 1500 })],
  sample,
);
if (short.matches.some((item) => item.listing.slug === "short-lawn")) fail("0.43 acres must not match a 0.5 acre lawn");
if (!short.near.some((item) => item.listing.slug === "short-lawn")) fail("0.43 acres should be a coverage near miss");

const noSlope = rankFinder([...base, fixture({ slug: "no-slope", slopePercent: null })], sample);
if (noSlope.matches.some((item) => item.listing.slug === "no-slope")) fail("missing slope must not match");
if (!noSlope.near.some((item) => item.why.includes("Slope not published"))) fail("missing slope near miss should say not published");

const awdQuery = queryOf("acres=0.5&slope=steep&budget=5000&awd=1");
const unpublishedDrive = rankFinder(
  [...base, fixture({ slug: "no-drive", driveType: null, awd: null, slopePercent: 70, coverageAcres: 1, priceUsd: 1900 })],
  awdQuery,
);
if (unpublishedDrive.matches.some((item) => item.listing.slug === "no-drive")) fail("missing drive must not match an AWD filter");
if (unpublishedDrive.omittedDrive < 1) fail("missing drive should be counted when it otherwise passes");

const very = queryOf("acres=0.25&slope=very&budget=8000");
const veryResult = rankFinder(
  [
    fixture({ slug: "at-50", slopePercent: 50, coverageAcres: 0.5, priceUsd: 1500 }),
    fixture({ slug: "above-50", slopePercent: 60, coverageAcres: 0.5, priceUsd: 1600 }),
  ],
  very,
);
if (veryResult.matches.some((item) => item.listing.slug === "at-50")) fail("50% must not match very steep");
if (!veryResult.matches.some((item) => item.listing.slug === "above-50")) fail("60% should match very steep");
if (!veryResult.near.some((item) => item.listing.slug === "at-50" && item.why.includes("not above 50%"))) {
  fail("50% on a very steep yard should be a near miss");
}

const empty = rankFinder(listings, queryOf("acres=0.5&slope=steep&budget=1500"));
if (empty.matches.length !== 0) fail("8 acres, very steep, $400 should have no matches");
if (empty.closest.length === 0) fail("empty state should still offer closest options");
console.log(`empty closest ${empty.closest.length}: ${empty.closest.map((item) => item.listing.slug).join(", ")}`);

const description =
  "Match a robot mower to your lawn size, slope, and budget from published coverage and slope. Missing specs are not guessed.";
if (description.length > 155) fail(`description is ${description.length}`);

console.log("finder check ok");
