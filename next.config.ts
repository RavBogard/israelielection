import path from "node:path";
import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import { FOLDS, RETURNS } from "./lib/folds";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/{,he/,ar/,fa/,de/,fr/,zh/}how-it-works": ["./data/timeline.json"],
    "/{,he/,ar/,fa/,de/,fr/,zh/}parties": ["./data/party-history.json"],
    "/{,he/,ar/,fa/,de/,fr/,zh/}widgets": ["./data/corrections.json"],
    "/{,he/,ar/,fa/,de/,fr/,zh/}glossary": ["./data/glossary.json"],
    "/{,he/,ar/,fa/,de/,fr/,zh/}match": [
      "./data/quiz.json",
      "./data/journeys.json",
      "./data/voting-rights.json",
    ],
    // The localized reference renderer verifies reviewed chart labels against
    // the original JSON at request time, including when no English MDX runs.
    "/{,he/,ar/,fa/,de/,fr/,zh/}{issues,communities,how-it-works}/**": [
      "./data/charts/*.json",
    ],
    "/{,he/,ar/,fa/,de/,fr/,zh/}american-lens": ["./data/charts/*.json"],
    "/api/card/vote-map": ["./public/vote-map/2022.json", "./public/vote-map/places.json", "./public/vote-map/boundaries.topo.json"],
    "/api/reference/worker": [
      "./data/timeline.json",
      "./data/party-history.json",
      "./data/corrections.json",
      "./data/glossary.json",
      "./data/quiz.json",
      "./data/journeys.json",
      "./data/voting-rights.json",
      "./content/**/*.mdx",
      "./content/*.mdx",
      "./data/charts/*.json",
    ],
  },
  pageExtensions: ["ts", "tsx", "mdx"],
  // Two root layouts (app/(en) and app/(he)/he), so unmatched URLs render app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  async headers() {
    return [
      {
        source: "/match",
        headers: [{ key: "Referrer-Policy", value: "no-referrer" }],
      },
      {
        source: "/:lang(he|ar|fa|de|fr|zh)/match",
        headers: [{ key: "Referrer-Policy", value: "no-referrer" }],
      },
      // A correction report opened from another page carries that page's address.
      ...["/widgets", "/:lang(he|ar|fa|de|fr|zh)/widgets"].map((source) => ({
        source,
        has: [{ type: "query" as const, key: "url" }],
        headers: [{ key: "Referrer-Policy", value: "no-referrer" }],
      })),
      {
        source: "/subscriptions/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
      {
        source: "/:lang(he|ar|fa|de|fr|zh)/subscriptions/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
    ];
  },
  async rewrites() {
    // iPhones ask for these two names when someone saves the site to the home screen, whatever the page's own icon link says.
    return ["/apple-touch-icon.png", "/apple-touch-icon-precomposed.png"].map((source) => ({ source, destination: "/apple-icon.png" }));
  },
  async redirects() {
    // The Coalition Builder has its own page again; old shared links keep their ?poll=&with= query.
    // The Palestinian-state issue page took its title's address (ruling 108).
    // The site moved to israelvotes.org (Daniel, 2026-10-28). The old domain keeps every path and query; /api stays
    // served there so signed worker deliveries and outside readers of the data endpoints keep working unchanged.
    const OLD_HOST = [{ type: "host" as const, value: "(?:www\\.)?israelielection\\.org" }];
    return [
      { source: "/", has: OLD_HOST, destination: "https://www.israelvotes.org/", permanent: true },
      { source: "/:path((?!api(?:/|$)).*)", has: OLD_HOST, destination: "https://www.israelvotes.org/:path", permanent: true },
      // Addresses people type and pass around, with their ?with= query kept. /coalitionbuilder had 59 views in six weeks.
      ...[["/coalition", "/coalition-builder"], ["/coalitionbuilder", "/coalition-builder"], ["/coalition_builder", "/coalition-builder"], ["/votemap", "/vote-map"], ["/vote_map", "/vote-map"]].flatMap(([source, destination]) => [
        { source, destination, permanent: true },
        { source: `/:lang(he|ar|fa|de|fr|zh)${source}`, destination: `/:lang${destination}`, permanent: true },
      ]),
      // Pages folded into fuller ones, in every language (Daniel, 2026-12-31): lib/folds.ts. Permanent, so search
      // engines pass the old page's standing to the new one; the campaign's own pages are temporary because they return.
      ...Object.entries(FOLDS).flatMap(([source, destination]) => [
        { source, destination, permanent: !RETURNS.has(source) },
        { source: `/:lang(he|ar|fa|de|fr|zh)${source}`, destination: `/:lang${destination === "/" ? "" : destination}`, permanent: !RETURNS.has(source) },
      ]),
      {
        source: "/issues/not-on-ballot",
        destination: "/issues/palestinian-state",
        permanent: true,
      },
      // Teaching resources were dropped (Daniel, 2026-10-06); old links land on the home page.
      { source: "/teach", destination: "/", permanent: false },
      // The 120 seats live on the home page; only their moments have addresses of their own.
      { source: "/seats", destination: "/", permanent: false },
      { source: "/:lang(he|ar|fa|de|fr|zh)/seats", destination: "/:lang", permanent: false },
      { source: "/teach/:path*", destination: "/", permanent: false },
      // Party match retired (Daniel, 2026-10-28 ruling); components/match/* and data/quiz.json stay for the next campaign.
      { source: "/match", destination: "/parties", permanent: false },
      { source: "/:lang(he|ar|fa|de|fr|zh)/match", destination: "/:lang/parties", permanent: false },
      // Three thin pages were folded into fuller ones (Daniel, 2026-12-30). A link's #event- or #revision- anchor carries over.
      ...[["/policies", "/issues"], ["/policies/:id", "/issues/:id"], ["/changes", "/government"], ["/reference", "/search#pages"], ["/elections", "/results"]].flatMap(([source, destination]) => [
        { source, destination, permanent: true },
        { source: `/:lang(he|ar|fa|de|fr|zh)${source}`, destination: `/:lang${destination}`, permanent: true },
      ]),
    ];
  },
};

// Reference pages are MDX in content/; their charts and party tables live in data/ (see lib/articles.ts).
// Glossary terms link to /glossary on first use (lib/remark-glossary.mjs; a string so Turbopack can load it).
export default createMDX({
  options: {
    remarkPlugins: [
      path.join(process.cwd(), "lib/remark-glossary.mjs"),
      path.join(process.cwd(), "lib/remark-headings.mjs"),
    ],
  },
})(nextConfig);
