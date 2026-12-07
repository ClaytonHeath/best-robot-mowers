import { formatAcres, formatNav, formatPrice, type NavigationType } from "./site";

/** Fields already on a listing. Used only to choose which facts a card shows. */
export interface ScanSpecSource {
  priceUsd?: number;
  coverageAcres: number;
  slopePercent?: number;
  navigation: NavigationType[];
  wireFree: boolean;
  cuttingWidthIn?: number;
  driveType?: string;
  ipRating?: string;
}

export interface ScanSpec {
  label: string;
  value: string;
}

/** Four to six hard specs for a card or listing strip. The full table stays the record. */
export function scanSpecs(listing: ScanSpecSource): ScanSpec[] {
  const rows: ScanSpec[] = [
    { label: "Price", value: formatPrice(listing.priceUsd) },
    { label: "Coverage", value: formatAcres(listing.coverageAcres) },
    {
      label: "Slope",
      value: listing.slopePercent !== undefined ? `${listing.slopePercent}%` : "Not stated",
    },
    { label: "Nav", value: formatNav(listing.navigation) },
    { label: "Boundary", value: listing.wireFree ? "Wire-free" : "Boundary wire" },
  ];
  if (listing.cuttingWidthIn) rows.push({ label: "Cut", value: `${listing.cuttingWidthIn} in` });
  else if (listing.driveType) rows.push({ label: "Drive", value: listing.driveType });
  else if (listing.ipRating) rows.push({ label: "Ingress", value: listing.ipRating });
  return rows;
}
