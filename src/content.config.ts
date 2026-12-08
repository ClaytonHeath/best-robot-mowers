import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const navigationType = z.enum([
  "lidar",
  "rtk",
  "vision",
  "boundary-wire",
  "hybrid",
]);

const optionalUrl = z
  .union([z.url(), z.literal("")])
  .optional()
  .transform((value) => (value ? value : undefined));

const listings = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/listings",
  }),
  schema: z.object({
    title: z.string().min(1),
    brand: z.string().min(1),
    slug: z
      .string()
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "slug must be lowercase kebab-case (e.g. segway-navimow-x390)",
      ),
    model: z.string().min(1),
    status: z.enum(["published", "draft"]),
    priceUsd: z.number().positive().optional(),
    priceNote: z.string(),
    coverageAcres: z.number().positive(),
    slopePercent: z.number().nonnegative().optional(),
    navigation: z
      .union([navigationType, z.array(navigationType).min(1)])
      .transform((value) => (Array.isArray(value) ? value : [value])),
    wireFree: z.boolean(),
    whoItsFor: z.string().min(1),
    /** Listing-page verdict. May include dated price and stock notes. Not shown on cards. */
    verdict: z.string().min(1),
    /**
     * Card blurb only: what it is for and the main catch, about 15–25 words.
     * No prices, dates, or cart/stock provenance — those stay in priceNote and verdict.
     */
    cardSummary: z.string().min(1),
    affiliateUrl: optionalUrl,
    officialUrl: optionalUrl,
    image: z.string().optional(),
    updated: z.coerce.date(),
    // Optional extras for the spec table. Omit rather than guess.
    cuttingWidthIn: z.number().positive().optional(),
    cuttingHeight: z.string().optional(),
    noiseDb: z.number().positive().optional(),
    weightLbs: z.number().positive().optional(),
    ipRating: z.string().optional(),
    driveType: z.string().optional(),
  }).superRefine((listing, ctx) => {
    const words = listing.cardSummary.trim().split(/\s+/).filter(Boolean);
    if (words.length < 12 || words.length > 30) {
      ctx.addIssue({
        code: "custom",
        path: ["cardSummary"],
        message: `cardSummary should be about 15–25 words (got ${words.length}).`,
      });
    }
    if (
      /\$|\bUSD\b|product\.js|schema\.org|priceValidUntil|guest cart|sold out|in stock|OutOfStock|InStock|MSRP|compare-at|\b(?:19|20)\d{2}-\d{2}-\d{2}\b|\b\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\b|\b(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\s+\d{1,2}\b/i.test(
        listing.cardSummary,
      )
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["cardSummary"],
        message:
          "cardSummary must not include prices, dates, or cart/stock provenance. Put those in priceNote and the listing-page verdict.",
      });
    }
    if (listing.status !== "published") return;
    const expected = `/mowers/${listing.slug}.webp`;
    if (listing.image !== expected) {
      ctx.addIssue({
        code: "custom",
        path: ["image"],
        message: `Published listings require image: ${expected}`,
      });
    }
  }),
});

const hubs = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/hubs",
  }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    slug: z
      .string()
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "slug must be lowercase kebab-case",
      ),
    updated: z.coerce.date(),
    status: z.enum(["published", "draft"]),
  }),
});

const guides = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/guides",
  }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1).max(155),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be lowercase kebab-case"),
    updated: z.coerce.date(),
    status: z.enum(["published", "draft"]),
    order: z.number().int().positive(),
    faqs: z
      .array(
        z.object({
          question: z.string().min(1),
          answer: z.string().min(1),
        }),
      )
      .min(1),
    sources: z
      .array(
        z.object({
          name: z.string().min(1),
          href: z.string().url(),
        }),
      )
      .min(1),
  }),
});

export const collections = { listings, hubs, guides };
