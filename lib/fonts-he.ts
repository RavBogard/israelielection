import localFont from "next/font/local";

/**
 * IBM Plex Sans Hebrew sets the interface's Hebrew; the :root:lang(he) stack in globals.css puts Public Sans first for
 * Latin and digits. Its own file so only the Hebrew edition loads it. See lib/fonts.ts for where the files come from.
 */
export const heSans = localFont({
  variable: "--font-he",
  src: [
    { path: "./fonts-woff2/plex-hebrew-400.woff2", weight: "400" },
    { path: "./fonts-woff2/plex-hebrew-500.woff2", weight: "500" },
    { path: "./fonts-woff2/plex-hebrew-600.woff2", weight: "600" },
    { path: "./fonts-woff2/plex-hebrew-700.woff2", weight: "700" },
  ],
  preload: true,
  adjustFontFallback: "Arial",
  declarations: [{ prop: "unicode-range", value: "U+0307-0308, U+0590-05FF, U+200C-2010, U+20AA, U+25CC, U+FB1D-FB4F" }],
});
