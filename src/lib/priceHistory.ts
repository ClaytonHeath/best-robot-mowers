import historyFile from "../data/price-history.json";
import { formatPrice, formatUpdated } from "./site";

export interface PricePoint {
  date: string;
  priceUsd: number;
  stock?: string;
}

export interface ListingHistory {
  checked: string;
  points: PricePoint[];
}

export interface PriceHistoryFile {
  source: string;
  note: string;
  asOf: string;
  listings: Record<string, ListingHistory>;
}

export interface Deal {
  slug: string;
  high: number;
  current: number;
  drop: number;
  percent: number;
  label: string;
  asOf: string;
}

export interface PriceChange {
  slug: string;
  date: string;
  from: number;
  to: number;
  delta: number;
  stock?: string;
}

const history = historyFile as PriceHistoryFile;

export function priceHistoryFile(): PriceHistoryFile {
  return history;
}

/** Consecutive prices less than $1 apart are one price. The later figure is kept. */
export function collapseNearPrices(points: PricePoint[]): PricePoint[] {
  const collapsed: PricePoint[] = [];
  for (const point of points) {
    const prev = collapsed.at(-1);
    if (
      prev &&
      (prev.stock ?? "") === (point.stock ?? "") &&
      Math.abs(toCents(prev.priceUsd) - toCents(point.priceUsd)) < 100
    ) {
      prev.priceUsd = point.priceUsd;
      continue;
    }
    collapsed.push({ ...point });
  }
  return collapsed;
}

export function historyFor(slug: string): ListingHistory | undefined {
  const series = history.listings[slug];
  if (!series) return undefined;
  return { checked: series.checked, points: collapseNearPrices(series.points) };
}

/**
 * A whole-dollar high next to a .99 price is that shelf price, one cent under.
 * $1,799 beside $1,199.99 compares as $1,798.99, so the drop is $599.
 */
function comparisonHigh(high: number, current: number): number {
  const highCents = toCents(high);
  const currentCents = toCents(current);
  if (highCents % 100 === 0 && currentCents % 100 === 99) return (highCents - 1) / 100;
  return high;
}

/** $599.01 and $599.99 display as $599 and $600. Amounts a cent or more off stay exact. */
export function displayedDollars(amount: number): number {
  const negative = amount < 0;
  const exact = Math.abs(toCents(amount));
  const nearestDollar = Math.round(exact / 100) * 100;
  const shown = Math.abs(exact - nearestDollar) <= 1 ? nearestDollar : exact;
  const dollars = shown / 100;
  return negative ? -dollars : dollars;
}

function toCents(price: number): number {
  return Math.round(price * 100);
}

export function highestPrice(points: PricePoint[]): number | undefined {
  if (points.length === 0) return undefined;
  return points.reduce((max, point) => (toCents(point.priceUsd) > toCents(max) ? point.priceUsd : max), points[0].priceUsd);
}

/** Current price below the highest price recorded for this listing. */
export function dealFor(slug: string, priceUsd: number | undefined): Deal | null {
  if (priceUsd === undefined) return null;
  const series = historyFor(slug);
  if (!series) return null;
  const high = highestPrice(series.points);
  if (high === undefined) return null;
  const dropCents = toCents(comparisonHigh(high, priceUsd)) - toCents(priceUsd);
  if (dropCents < 100) return null;
  const drop = displayedDollars(dropCents / 100);
  return {
    slug,
    high,
    current: priceUsd,
    drop,
    percent: (drop / high) * 100,
    label: `Down ${formatPrice(drop)} from ${formatPrice(high)}`,
    asOf: series.checked,
  };
}

export function formatPercent(percent: number): string {
  const rounded = Math.round(percent * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(1)}%`;
}

export function signedPrice(delta: number): string {
  const shown = displayedDollars(delta);
  if (toCents(shown) === 0) return formatPrice(0);
  const abs = formatPrice(Math.abs(shown));
  return shown > 0 ? `+${abs}` : `−${abs}`;
}

export function formatIsoDate(iso: string): string {
  return formatUpdated(new Date(`${iso}T00:00:00.000Z`));
}

export function shiftIsoDate(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function sparkSummary(title: string, points: PricePoint[]): string {
  if (points.length === 0) return `${title} has no recorded price.`;
  const first = points[0];
  const last = points[points.length - 1];
  const high = highestPrice(points);
  if (points.length === 1 || high === undefined) {
    return `${title}: one recorded price, ${formatPrice(first.priceUsd)} on ${formatIsoDate(first.date)}. No earlier price is in this listing's history.`;
  }
  return `${title}: recorded price from ${formatPrice(first.priceUsd)} on ${formatIsoDate(first.date)} to ${formatPrice(last.priceUsd)} on ${formatIsoDate(last.date)}. Highest recorded ${formatPrice(high)}. ${points.length} recorded prices.`;
}

export interface SparkGeometry {
  viewBox: string;
  points: string;
  lastX: number;
  lastY: number;
}

/** Step line through recorded prices. Coordinates sit inside the viewBox. */
export function sparkGeometry(prices: number[], width: number, height: number): SparkGeometry {
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const span = max - min || 1;
  const padX = 4;
  const padY = 5;
  const xAt = (index: number) =>
    prices.length === 1 ? width / 2 : padX + (index / (prices.length - 1)) * (width - padX * 2);
  const yAt = (price: number) => padY + (1 - (price - min) / span) * (height - padY * 2);
  const coords = [`${xAt(0).toFixed(1)},${yAt(prices[0]).toFixed(1)}`];
  for (let index = 1; index < prices.length; index += 1) {
    coords.push(`${xAt(index).toFixed(1)},${yAt(prices[index - 1]).toFixed(1)}`);
    coords.push(`${xAt(index).toFixed(1)},${yAt(prices[index]).toFixed(1)}`);
  }
  return {
    viewBox: `0 0 ${width} ${height}`,
    points: coords.join(" "),
    lastX: Number(xAt(prices.length - 1).toFixed(1)),
    lastY: Number(yAt(prices[prices.length - 1]).toFixed(1)),
  };
}

export function changesFor(slug: string): PriceChange[] {
  const series = historyFor(slug);
  if (!series || series.points.length < 2) return [];
  const changes: PriceChange[] = [];
  for (let index = 1; index < series.points.length; index += 1) {
    const prev = series.points[index - 1];
    const point = series.points[index];
    changes.push({
      slug,
      date: point.date,
      from: prev.priceUsd,
      to: point.priceUsd,
      delta: (toCents(point.priceUsd) - toCents(prev.priceUsd)) / 100,
      stock: point.stock,
    });
  }
  return changes;
}

export function isOnOrAfter(date: string, start: string): boolean {
  return date >= start;
}
