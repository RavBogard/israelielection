import type { Metadata } from "next";
import Link from "next/link";
import May9Game from "@/components/may-9/May9Game";
import { may9Strings, PAGE_WORDS } from "@/components/may-9/words";
import PageHead from "@/components/PageHead";
import { alternates, localizedAlternates } from "@/lib/canonical";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageDict, pageText, sourceName } from "@/lib/i18n/page-text";
import type { PageDict } from "@/lib/i18n/page-text-client";
import { cardPath, cleanRun, endingOf, game, headline, PATH, scoreLine } from "@/lib/may-9";

export type May9Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
/** Only a finished run is a result worth opening on; part of one starts the game over. */
async function sharedRun({ searchParams }: May9Props) {
  const q = (await searchParams).run, run = cleanRun(typeof q === "string" ? q : "");
  return endingOf(run) ? run : "";
}
/** The game's strings, and the names of those sources that describe a document rather than an outlet. */
export function may9Dict(lang: Lang): PageDict {
  if (lang === "en") return {};
  const sources = Object.values(game.sources).flatMap((s) => { const name = sourceName(s.name, lang); return name === null ? [] : [[s.name, name]]; });
  return { ...pageDict(lang, may9Strings()), ...Object.fromEntries(sources) };
}

export async function may9Metadata(props: May9Props, lang: Lang): Promise<Metadata> {
  const t = pageText(lang), run = await sharedRun(props), end = endingOf(run), card = cardPath(run, lang), path = editionPath(PATH, lang)!;
  const title = end ? t(PAGE_WORDS.linkTitle, headline(run, t)) : t(game.title), description = end ? t(PAGE_WORDS.linkText, scoreLine(end, t)) : t(game.standfirst);
  return { title, description, alternates: lang === "en" ? alternates(PATH) : localizedAlternates(path), openGraph: { title, description, images: [{ url: card, width: 1200, height: 630 }] }, twitter: { card: "summary_large_image", title, description, images: [card] } };
}

/** /coalition-builder/get-to-may-9, in every edition. */
export default async function May9Page({ lang, ...props }: May9Props & { lang: Lang }) {
  const t = pageText(lang);
  return (
    <div className="wrap">
      <PageHead title={t(game.title)} standfirst={t(game.standfirst)}><p className="ph-meta">{t(game.intro)} <Link href={editionPath("/coalition-builder", lang)!}>{t(PAGE_WORDS.builder)}</Link></p></PageHead>
      <May9Game initial={await sharedRun(props)} lang={lang} dict={may9Dict(lang)} />
    </div>
  );
}
