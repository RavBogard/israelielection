import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CallVote from "@/components/call/CallVote";
import OwnWords from "@/components/OwnWords";
import PageHead from "@/components/PageHead";
import { SourceItems } from "@/components/SourceList";
import { callView, calls, seatColors } from "@/lib/calls";
import { alternates } from "@/lib/canonical";
import { israelDate } from "@/lib/home-since";
import { ownWordsForCall } from "@/lib/own-words";
import { resultsNow } from "@/lib/results-live";

/** Hourly, so that a vote whose last day has passed stops taking calls. */
export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => calls.map((c) => ({ vote: c.id }));
type Props = { params: Promise<{ vote: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { vote } = await params, c = calls.find((x) => x.id === vote);
  if (!c) return {};
  const url = `/call/${vote}`, description = "Make your call, then send it to a friend. They see yours only after making their own.", images = [{ url: `/api/card/call/${vote}`, width: 1200, height: 630, alt: c.title }];
  return { title: c.title, description, alternates: alternates(url), openGraph: { title: c.title, description, url, images }, twitter: { card: "summary_large_image", title: c.title, description, images } };
}

/** /call/<vote>: call a vote before it happens. English only. */
export default async function Page({ params }: Props) {
  const c = callView((await params).vote, israelDate(resultsNow()));
  if (!c) notFound();
  const others = calls.filter((x) => x.id !== c.id), pair = ownWordsForCall(c.id);
  return (
    <div className="wrap">
      <PageHead title={c.title} standfirst={c.what}><p className="ph-meta">Call the vote</p></PageHead>
      <CallVote call={c} colors={seatColors(c)} />
      {pair && <OwnWords pair={pair} />}
      <section className="cv-more">
        <p>{c.after} Passing takes more votes for than against. Sitting out does not count.</p>
        <p>We do not show odds or what other readers called, because we do not keep it. The four who broke with the coalition on its first day are Elyasaf Peretz, Sharon Sharabi, Meir Porush and Elyakim Stark. One Likud member was absent that day and is counted here with the party.</p>
        <p className="fig-src">Sources: <SourceItems list={c.sources} lang="en" /></p>
        <ul className="gh-links">{others.map((x) => <li key={x.id}><Link href={`/call/${x.id}`}>Call another: {x.title}</Link></li>)}<li><Link href="/government/how-it-could-end">Every date, and every way it could end</Link></li></ul>
      </section>
    </div>
  );
}
