/** What every edition's /parliament/[member] route shares. */
import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import MemberPage from "@/components/pages/MemberPage";
import { factionName } from "@/components/gov-graphics/names";
import { alternates, localizedAlternates } from "./canonical";
import { editionPath, type Lang } from "./i18n";
import { pageText } from "./i18n/page-text";
import { members } from "./knesset";
import { findMember, memberPath, nameIn, slugOf } from "./knesset-people";
import { posts } from "./knesset-posts";
import { currentElection } from "./political-record/elections";

type Props = { params: Promise<{ member: string }> };
export const memberParams = () => members.map((m) => ({ member: slugOf(m) }));
export async function memberMetadata({ params }: Props, lang: Lang): Promise<Metadata> {
  const m = findMember((await params).member);
  if (!m) return {};
  const t = pageText(lang), name = nameIn(m, lang).text, path = editionPath(memberPath(m), lang)!;
  return { title: t("{0}: votes, offices and committees", name), description: t("{0} of {1}: government and Knesset offices, committee seats, and every recorded vote since the government took office.", name, factionName(m.faction, lang)), alternates: lang === "en" ? alternates(path) : localizedAlternates(path) };
}
export async function memberRoute({ params }: Props, lang: Lang) {
  const key = (await params).member, m = findMember(key);
  if (!m) notFound();
  // The record serves one Knesset; the next one's members are not in it.
  if (posts.electionId !== currentElection().id) redirect(editionPath("/parliament", lang)!);
  if (key !== slugOf(m)) permanentRedirect(editionPath(memberPath(m), lang)!);
  return <MemberPage member={m} lang={lang} />;
}
