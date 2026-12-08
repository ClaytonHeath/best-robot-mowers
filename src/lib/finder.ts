/** Same acre and price wording as the catalog cards. Kept local so this file can run outside Vite. */
function formatAcres(acres: number): string {
  const rounded = Number.isInteger(acres) ? acres.toFixed(0) : acres.toString();
  return `${rounded} acre${acres === 1 ? "" : "s"}`;
}

function formatPrice(priceUsd: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: Number.isInteger(priceUsd) ? 0 : 2,
  }).format(priceUsd);
}

export type FinderNavigation = "lidar" | "rtk" | "vision" | "boundary-wire" | "hybrid";

/**
 * Match: published coverage at least the lawn, published slope covering the band,
 * price within budget, and any optional preference that is turned on.
 * Comfortable coverage is at least 1.2× the lawn. A match under that still shows,
 * after the comfortable ones, then by price, low to high.
 * Flat, moderate, and steep use the top of the band (15%, 35%, 50%).
 * Very steep means the yard is steeper than 50%, so a 50% rating is not a match.
 * A near miss fails exactly one gate by a little: up to 15% over budget,
 * coverage down to 85% of the lawn, or slope within 10 points.
 * A missing slope, price, or drive type does not pass that filter.
 */

export const SQFT_PER_ACRE = 43560;
export const COMFORT_RATIO = 1.2;
export const NEAR_COVERAGE_RATIO = 0.85;
export const NEAR_BUDGET_RATIO = 1.15;
export const NEAR_SLOPE_POINTS = 10;
export const NEAR_LIMIT = 6;
export const CLOSEST_LIMIT = 6;
export const MAX_LAWN_ACRES = 20;
export const MAX_BUDGET = 20000;
export const BUDGET_SLIDER_MIN = 500;
export const BUDGET_SLIDER_MAX = 7000;

export const SIZE_PRESETS = [
  { acres: 0.1, label: "0.1" },
  { acres: 0.25, label: "0.25" },
  { acres: 0.5, label: "0.5" },
  { acres: 1, label: "1" },
  { acres: 1.5, label: "1.5+" },
] as const;

export const SLOPE_PRESETS = [
  { id: "flat", label: "Flat", range: "Under 15%", need: 15 },
  { id: "moderate", label: "Moderate", range: "15–35%", need: 35 },
  { id: "steep", label: "Steep", range: "35–50%", need: 50 },
  { id: "very", label: "Very steep", range: "50%+", need: 51 },
] as const;

export const BUDGET_PRESETS = [1000, 1500, 2000, 3000, 5000] as const;

export type SlopeId = (typeof SLOPE_PRESETS)[number]["id"];
export type FinderNav = "rtk" | "vision" | "lidar";
export type SizeUnit = "acres" | "sqft";

export const BROWSE_BANDS = [
  {
    id: "under-025",
    title: "Under 0.25 acre",
    note: "Published coverage under 0.25 acre.",
  },
  {
    id: "025",
    title: "0.25 to under 0.5 acre",
    note: "Published coverage from 0.25 acre up to, not including, 0.5 acre.",
  },
  {
    id: "05",
    title: "0.5 to under 1 acre",
    note: "Published coverage from 0.5 acre up to, not including, 1 acre.",
  },
  {
    id: "1",
    title: "1 to under 1.5 acres",
    note: "Published coverage from 1 acre up to, not including, 1.5 acres.",
  },
  {
    id: "15",
    title: "1.5 acres and over",
    note: "Published coverage of 1.5 acres or more. A larger band also covers a smaller lawn.",
  },
] as const;

export type BrowseBandId = (typeof BROWSE_BANDS)[number]["id"];

export function browseBandId(acres: number): BrowseBandId {
  if (acres < 0.25) return "under-025";
  if (acres < 0.5) return "025";
  if (acres < 1) return "05";
  if (acres < 1.5) return "1";
  return "15";
}

export interface FinderListing {
  slug: string;
  title: string;
  brand: string;
  cardSummary: string;
  priceUsd: number | null;
  coverageAcres: number;
  slopePercent: number | null;
  navigation: FinderNavigation[];
  wireFree: boolean;
  driveType: string | null;
  /** True or false when drive type is published. Null when it is not. */
  awd: boolean | null;
  image: string;
  href: string;
  dealLabel: string | null;
  dealAsOf: string | null;
}

export interface FinderState {
  acres: number | null;
  unit: SizeUnit;
  sqft: number | null;
  slopeId: SlopeId | null;
  budget: number | null;
  wireFree: boolean;
  nav: FinderNav | null;
  awd: boolean;
}

export interface FinderQuery {
  acres: number;
  unit: SizeUnit;
  sqft: number | null;
  slopeId: SlopeId;
  slopeNeed: number;
  budget: number | null;
  wireFree: boolean;
  nav: FinderNav | null;
  awd: boolean;
}

export interface Issue {
  code:
    | "coverage"
    | "slope"
    | "slope-missing"
    | "budget"
    | "price-missing"
    | "wire"
    | "nav"
    | "awd"
    | "awd-missing";
  gap: number;
}

export interface ScoredListing {
  listing: FinderListing;
  comfortable: boolean;
  why: string;
  issues: Issue[];
}

export interface FinderResult {
  matches: ScoredListing[];
  near: ScoredListing[];
  closest: ScoredListing[];
  omittedSlope: number;
  omittedDrive: number;
}

/** Published drive only. Model names are not used. 4WD counts as all-wheel drive. */
export function publishedAwd(driveType: string | undefined | null): boolean | null {
  if (!driveType?.trim()) return null;
  if (/\bAWD\b/i.test(driveType) || /\b4WD\b/i.test(driveType) || /all[-\s]?wheel/i.test(driveType)) {
    return true;
  }
  return false;
}

export function roundAcres(acres: number): number {
  return Math.round(acres * 10000) / 10000;
}

export function trimNumber(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

export function isComfortable(coverageAcres: number, lawnAcres: number): boolean {
  return coverageAcres + 1e-9 >= lawnAcres * COMFORT_RATIO;
}

export function priceLabel(priceUsd: number | null): string {
  if (priceUsd == null) return "Not published";
  return formatPrice(priceUsd);
}

export function formatQueryLawn(query: Pick<FinderQuery, "acres" | "unit" | "sqft">): string {
  if (query.unit === "sqft") {
    const sqft = query.sqft ?? Math.round(query.acres * SQFT_PER_ACRE);
    return `${sqft.toLocaleString("en-US")} sq ft`;
  }
  return `${trimNumber(query.acres)} acre`;
}

function numberOrNull(value: string | null): number | null {
  if (value == null || value.trim() === "") return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return parsed;
}

function slopeIdOrNull(value: string | null): SlopeId | null {
  return SLOPE_PRESETS.some((preset) => preset.id === value) ? (value as SlopeId) : null;
}

function navOrNull(value: string | null): FinderNav | null {
  if (value === "rtk" || value === "vision" || value === "lidar") return value;
  return null;
}

export function stateFromParams(params: URLSearchParams): FinderState {
  const unit: SizeUnit = params.get("unit") === "sqft" ? "sqft" : "acres";
  const sqftParam = numberOrNull(params.get("sqft"));
  const sizeParam = numberOrNull(params.get("size"));
  let acres = numberOrNull(params.get("acres"));
  let sqft: number | null = null;

  if (unit === "sqft" && sqftParam != null && sqftParam > 0) {
    sqft = Math.round(sqftParam);
    acres = roundAcres(sqft / SQFT_PER_ACRE);
  } else if (unit === "sqft" && sizeParam != null && sizeParam > 0 && acres == null) {
    sqft = Math.round(sizeParam);
    acres = roundAcres(sqft / SQFT_PER_ACRE);
  } else if (sizeParam != null && acres == null) {
    acres = unit === "sqft" ? roundAcres(sizeParam / SQFT_PER_ACRE) : roundAcres(sizeParam);
    if (unit === "sqft") sqft = Math.round(sizeParam);
  } else if (acres != null) {
    acres = roundAcres(acres);
    if (unit === "sqft") sqft = sqftParam != null ? Math.round(sqftParam) : Math.round(acres * SQFT_PER_ACRE);
  }

  if (acres == null || acres <= 0 || acres > MAX_LAWN_ACRES) {
    acres = null;
    sqft = unit === "sqft" ? sqft : null;
  }

  let budget = numberOrNull(params.get("budget"));
  if (budget == null || budget <= 0 || budget > MAX_BUDGET) budget = null;
  else budget = Math.round(budget);

  return {
    acres,
    unit,
    sqft: unit === "sqft" ? sqft : null,
    slopeId: slopeIdOrNull(params.get("slope")),
    budget,
    wireFree: params.get("wire") === "1",
    nav: navOrNull(params.get("nav")),
    awd: params.get("awd") === "1",
  };
}

export function paramsFromState(state: FinderState): URLSearchParams {
  const params = new URLSearchParams();
  if (state.acres != null && state.acres > 0) params.set("acres", String(roundAcres(state.acres)));
  if (state.unit === "sqft") {
    params.set("unit", "sqft");
    if (state.sqft != null) params.set("sqft", String(Math.round(state.sqft)));
  }
  if (state.slopeId) params.set("slope", state.slopeId);
  if (state.budget != null) params.set("budget", String(Math.round(state.budget)));
  if (state.wireFree) params.set("wire", "1");
  if (state.nav) params.set("nav", state.nav);
  if (state.awd) params.set("awd", "1");
  return params;
}

export function queryFromState(state: FinderState): FinderQuery | null {
  if (state.acres == null || state.slopeId == null) return null;
  const preset = SLOPE_PRESETS.find((item) => item.id === state.slopeId);
  if (!preset) return null;
  return {
    acres: state.acres,
    unit: state.unit,
    sqft: state.sqft,
    slopeId: state.slopeId,
    slopeNeed: preset.need,
    budget: state.budget,
    wireFree: state.wireFree,
    nav: state.nav,
    awd: state.awd,
  };
}

function cents(amount: number): number {
  return Math.round(amount * 100);
}

function listingIssues(listing: FinderListing, query: FinderQuery): Issue[] {
  const issues: Issue[] = [];
  if (listing.coverageAcres < query.acres) {
    issues.push({ code: "coverage", gap: query.acres - listing.coverageAcres });
  }
  if (listing.slopePercent == null) {
    issues.push({ code: "slope-missing", gap: 0 });
  } else if (query.slopeId === "very") {
    if (listing.slopePercent <= 50) {
      issues.push({ code: "slope", gap: Math.max(50 - listing.slopePercent, 0.01) });
    }
  } else if (listing.slopePercent < query.slopeNeed) {
    issues.push({ code: "slope", gap: query.slopeNeed - listing.slopePercent });
  }
  if (query.budget != null) {
    if (listing.priceUsd == null) issues.push({ code: "price-missing", gap: 0 });
    else if (cents(listing.priceUsd) > cents(query.budget)) {
      issues.push({ code: "budget", gap: (cents(listing.priceUsd) - cents(query.budget)) / 100 });
    }
  }
  if (query.wireFree && !listing.wireFree) issues.push({ code: "wire", gap: 1 });
  if (query.nav && !listing.navigation.includes(query.nav)) issues.push({ code: "nav", gap: 1 });
  if (query.awd) {
    if (listing.awd == null) issues.push({ code: "awd-missing", gap: 1 });
    else if (!listing.awd) issues.push({ code: "awd", gap: 1 });
  }
  return issues;
}

function isNearMiss(listing: FinderListing, query: FinderQuery, issues: Issue[]): boolean {
  if (issues.length !== 1) return false;
  const issue = issues[0];
  if (issue.code === "budget" && query.budget != null && listing.priceUsd != null) {
    return cents(listing.priceUsd) <= Math.round(query.budget * NEAR_BUDGET_RATIO * 100);
  }
  if (issue.code === "coverage") return listing.coverageAcres + 1e-9 >= query.acres * NEAR_COVERAGE_RATIO;
  if (issue.code === "slope") return issue.gap <= NEAR_SLOPE_POINTS;
  return issue.code === "slope-missing" || issue.code === "price-missing";
}

function slopePhrase(listing: FinderListing): string {
  return listing.slopePercent == null ? "slope not published" : `${trimNumber(listing.slopePercent)}% slope`;
}

function whyMatch(listing: FinderListing, query: FinderQuery): string {
  const lawn = formatQueryLawn(query);
  const rated = formatAcres(listing.coverageAcres);
  const coverage = isComfortable(listing.coverageAcres, query.acres)
    ? `Rated ${rated} for your ${lawn} lawn`
    : `Rated ${rated} for your ${lawn} lawn, near the published limit`;
  const drive = query.awd && listing.driveType ? `; published drive ${listing.driveType}` : "";
  return `${coverage}; ${slopePhrase(listing)}${drive}.`;
}

function whyMiss(listing: FinderListing, query: FinderQuery, issues: Issue[]): string {
  const lawn = formatQueryLawn(query);
  const rated = formatAcres(listing.coverageAcres);
  const parts: string[] = [];
  for (const issue of issues) {
    if (issue.code === "coverage") {
      parts.push(`Rated ${rated} for your ${lawn} lawn, short of that size`);
    } else if (issue.code === "slope" && query.slopeId === "very") {
      parts.push(`${trimNumber(listing.slopePercent ?? 0)}% slope is not above 50%`);
    } else if (issue.code === "slope") {
      parts.push(
        `${trimNumber(listing.slopePercent ?? 0)}% slope is under the ${trimNumber(query.slopeNeed)}% this band needs`,
      );
    } else if (issue.code === "slope-missing") {
      parts.push("Slope not published");
    } else if (issue.code === "budget" && query.budget != null && listing.priceUsd != null) {
      parts.push(
        `${formatPrice(listing.priceUsd)} is ${formatPrice(issue.gap)} over a ${formatPrice(query.budget)} budget`,
      );
    } else if (issue.code === "price-missing") {
      parts.push("Price not published");
    } else if (issue.code === "wire") {
      parts.push("Uses a boundary wire");
    } else if (issue.code === "nav") {
      const name = query.nav === "lidar" ? "LiDAR" : query.nav === "rtk" ? "RTK" : "vision";
      parts.push(`Navigation does not include ${name}`);
    } else if (issue.code === "awd") {
      parts.push(listing.driveType ? `Published drive is ${listing.driveType}` : "Drive is not all-wheel drive");
    } else if (issue.code === "awd-missing") {
      parts.push("Drive type not published");
    }
  }
  if (!issues.some((issue) => issue.code === "coverage")) {
    parts.push(`rated ${rated} for your ${lawn} lawn`);
  }
  if (!issues.some((issue) => issue.code === "slope" || issue.code === "slope-missing")) {
    parts.push(slopePhrase(listing));
  }
  const line = parts.join("; ");
  return line.endsWith(".") ? line : `${line}.`;
}

function priceKey(priceUsd: number | null): number {
  return priceUsd == null ? Number.POSITIVE_INFINITY : priceUsd;
}

function byPriceThenTitle(a: ScoredListing, b: ScoredListing): number {
  const price = priceKey(a.listing.priceUsd) - priceKey(b.listing.priceUsd);
  if (price !== 0) return price;
  return a.listing.title.localeCompare(b.listing.title);
}

function nearRank(issue: Issue): number {
  if (issue.code === "budget") return 0;
  if (issue.code === "slope") return 1;
  if (issue.code === "coverage") return 2;
  if (issue.code === "slope-missing" || issue.code === "price-missing") return 3;
  return 4;
}

function distance(listing: FinderListing, query: FinderQuery, issues: Issue[]): number {
  let score = issues.length * 8;
  for (const issue of issues) {
    if (issue.code === "coverage") score += (issue.gap / query.acres) * 100;
    else if (issue.code === "slope") score += issue.gap;
    else if (issue.code === "slope-missing" || issue.code === "price-missing") score += 22;
    else if (issue.code === "budget" && query.budget) score += (issue.gap / query.budget) * 40;
    else if (issue.code === "awd-missing") score += 18;
    else score += 28;
  }
  if (listing.coverageAcres + 1e-9 < query.acres) score += 0;
  return score;
}

export function rankFinder(listings: FinderListing[], query: FinderQuery): FinderResult {
  const matches: ScoredListing[] = [];
  const near: ScoredListing[] = [];
  const missed: { scored: ScoredListing; distance: number }[] = [];
  let omittedSlope = 0;
  let omittedDrive = 0;

  for (const listing of listings) {
    const issues = listingIssues(listing, query);
    if (issues.length === 0) {
      matches.push({
        listing,
        comfortable: isComfortable(listing.coverageAcres, query.acres),
        why: whyMatch(listing, query),
        issues,
      });
      continue;
    }
    if (issues.length === 1 && issues[0].code === "slope-missing") omittedSlope += 1;
    if (query.awd && issues.length === 1 && issues[0].code === "awd-missing") omittedDrive += 1;
    const scored: ScoredListing = {
      listing,
      comfortable: false,
      why: whyMiss(listing, query, issues),
      issues,
    };
    if (isNearMiss(listing, query, issues)) near.push(scored);
    missed.push({ scored, distance: distance(listing, query, issues) });
  }

  matches.sort((a, b) => {
    if (a.comfortable !== b.comfortable) return a.comfortable ? -1 : 1;
    return byPriceThenTitle(a, b);
  });
  near.sort((a, b) => {
    const rank = nearRank(a.issues[0]) - nearRank(b.issues[0]);
    if (rank !== 0) return rank;
    const gap = a.issues[0].gap - b.issues[0].gap;
    if (gap !== 0) return gap;
    return byPriceThenTitle(a, b);
  });
  missed.sort((a, b) => a.distance - b.distance || byPriceThenTitle(a.scored, b.scored));

  return {
    matches,
    near: near.slice(0, NEAR_LIMIT),
    closest: missed.slice(0, CLOSEST_LIMIT).map((item) => item.scored),
    omittedSlope,
    omittedDrive,
  };
}

function preferencePhrase(query: FinderQuery): string {
  const parts: string[] = [];
  if (query.wireFree) parts.push("wire-free");
  if (query.nav === "rtk") parts.push("RTK");
  if (query.nav === "vision") parts.push("vision");
  if (query.nav === "lidar") parts.push("LiDAR");
  if (query.awd) parts.push("all-wheel drive");
  return parts.length ? `, ${parts.join(", ")}` : "";
}

export function resultSummary(result: FinderResult, query: FinderQuery): string {
  const lawn = formatQueryLawn(query);
  const band = SLOPE_PRESETS.find((preset) => preset.id === query.slopeId);
  const slope = band ? `${band.label.toLowerCase()} (${band.range})` : "chosen";
  const budget = query.budget == null ? "no price cap" : `a ${formatPrice(query.budget)} budget`;
  const filters = preferencePhrase(query);
  let text =
    result.matches.length === 0
      ? `No published listing meets a ${lawn} lawn, ${slope} slope, and ${budget}${filters}.`
      : `${result.matches.length} ${result.matches.length === 1 ? "match" : "matches"} for a ${lawn} lawn, ${slope} slope, and ${budget}${filters}.`;
  if (result.matches.length === 0 && result.closest.length) text += " Closest options are below.";
  if (result.omittedSlope) {
    const noun = result.omittedSlope === 1 ? "listing does" : "listings do";
    text += ` Slope is not published on ${result.omittedSlope} ${noun} that otherwise pass.`;
  }
  if (query.awd && result.omittedDrive) {
    const noun = result.omittedDrive === 1 ? "listing does" : "listings do";
    const pronoun = result.omittedDrive === 1 ? "it is" : "they are";
    text += ` Drive type is not published on ${result.omittedDrive} ${noun} that otherwise pass, so ${pronoun} not counted as all-wheel drive.`;
  }
  return text;
}

export function specGapCounts(listings: FinderListing[]): {
  total: number;
  slope: string[];
  price: string[];
  drive: string[];
  navigation: string[];
} {
  return {
    total: listings.length,
    slope: listings.filter((listing) => listing.slopePercent == null).map((listing) => listing.slug),
    price: listings.filter((listing) => listing.priceUsd == null).map((listing) => listing.slug),
    drive: listings.filter((listing) => listing.awd == null).map((listing) => listing.slug),
    navigation: listings.filter((listing) => listing.navigation.length === 0).map((listing) => listing.slug),
  };
}
