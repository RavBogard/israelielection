import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { localizedAlternates } from "@/lib/canonical";
import { hallData } from "@/lib/hall/build";
import { hallLangs } from "@/lib/hall/langs";
import { findMoment, isRetired, momentWords } from "@/lib/hall/moments";
import { israelDate } from "@/lib/home-since";
import { editionPath, type Lang } from "@/lib/i18n";
import { resultsNow } from "@/lib/results-live";
import HomePage from "./HomePage";

export type SeatsProps = { params: Promise<{ moment: string }> };

/** A link to a date ahead outlives the date, and an edition may not have the seats yet: both land on the home page. */
async function wanted({ params }: SeatsProps, lang: Lang) {
  const slug = (await params).moment, home = editionPath("/", lang)!;
  if (!hallLangs.includes(lang)) redirect(home);
  const data = hallData(lang, israelDate(resultsNow())), moment = findMoment(data, slug);
  if (!moment) { if (isRetired(slug)) redirect(home); notFound(); }
  return { slug, words: momentWords(data, moment) };
}

/** What a chat app shows for a sent moment: its own words, address and picture. */
export async function seatsMetadata(props: SeatsProps, lang: Lang): Promise<Metadata> {
  const { slug, words } = await wanted(props, lang), url = editionPath(`/seats/${slug}`, lang)!, description = `${words.when}. ${words.text}`, images = [{ url: `/api/card/seats/${lang}/${slug}`, width: 1200, height: 630, alt: `${words.title}. ${words.text}` }];
  return { title: words.title, description, alternates: localizedAlternates(url), openGraph: { title: words.title, description, url, images }, twitter: { card: "summary_large_image", title: words.title, description, images } };
}

/** /seats/<moment>, in every edition: the home page, opened on that moment. */
export default async function SeatsPage({ lang, ...props }: SeatsProps & { lang: Lang }) {
  const { slug } = await wanted(props, lang);
  return <HomePage lang={lang} revalidate={3600} moment={slug} />;
}
