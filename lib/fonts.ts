import localFont from "next/font/local";

// Frank Ruhl Libre is the Latin companion of Frank-Rühl, the face Hebrew newspapers have been
// set in since 1910: it carries the headlines, the seat numbers and the prose. Public Sans, the
// face of the teaching deck, carries the interface: labels, tables, controls.
// Shared by every edition's root layout; the Hebrew and Arabic sans are in lib/fonts-he.ts and
// lib/fonts-arabic.ts so the other editions never load them.
//
// The files in lib/fonts-woff2 are the ones Google Fonts serves, kept here because downloading them
// during a build failed too often. next/font/local has no subsets, so each script is a face of its
// own with Google's unicode-range, and globals.css lists them in order: the Latin face comes last
// because it alone brings a system fallback.
const frankHebrew = localFont({
  variable: "--font-frank-hebrew",
  src: "./fonts-woff2/frank-hebrew.woff2",
  weight: "400 900",
  preload: true,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0307-0308, U+0590-05FF, U+200C-2010, U+20AA, U+25CC, U+FB1D-FB4F" }],
});
const frankExt = localFont({
  variable: "--font-frank-ext",
  src: "./fonts-woff2/frank-latin-ext.woff2",
  weight: "400 900",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
});
const frankLatin = localFont({
  variable: "--font-frank-latin",
  src: "./fonts-woff2/frank-latin.woff2",
  weight: "400 900",
  preload: true,
  adjustFontFallback: "Times New Roman",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});
const sansExt = localFont({
  variable: "--font-sans-ext",
  src: "./fonts-woff2/sans-latin-ext.woff2",
  weight: "400 700",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
});
const sansLatin = localFont({
  variable: "--font-sans-latin",
  src: "./fonts-woff2/sans-latin.woff2",
  weight: "400 700",
  preload: true,
  adjustFontFallback: "Arial",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

export const frank = { variable: `${frankHebrew.variable} ${frankExt.variable} ${frankLatin.variable}` };
export const sans = { variable: `${sansExt.variable} ${sansLatin.variable}` };
