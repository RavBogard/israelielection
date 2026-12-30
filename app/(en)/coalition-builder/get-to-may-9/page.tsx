import type { Metadata } from "next";
import Link from "next/link";
import May9Game from "@/components/may-9/May9Game";
import PageHead from "@/components/PageHead";
import { alternates } from "@/lib/canonical";
import { cardPath, cleanRun, endingOf, game, headline, PATH, scoreLine } from "@/lib/may-9";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
/** Only a finished run is a result worth opening on; part of one starts the game over. */
async function sharedRun({ searchParams }: Props) {
  const q = (await searchParams).run, run = cleanRun(typeof q === "string" ? q : "");
  return endingOf(run) ? run : "";
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const run = await sharedRun(props), end = endingOf(run), images = [{ url: cardPath(run), width: 1200, height: 630 }];
  const title = end ? `${headline(run)}: a game about Israel's government` : game.title, description = end ? `In my game: ${scoreLine(end)} Can you do better? Pass a service law and a budget by May 9, on the real Knesset's numbers.` : game.standfirst;
  return { title, description, alternates: alternates(PATH), openGraph: { title, description, images }, twitter: { card: "summary_large_image", title, description, images: [cardPath(run)] } };
}

export default async function Page(props: Props) {
  return (
    <div className="wrap">
      <PageHead title={game.title} standfirst={game.standfirst}><p className="ph-meta">{game.intro} Part of the <Link href="/coalition-builder">Coalition Builder</Link>.</p></PageHead>
      <May9Game initial={await sharedRun(props)} />
    </div>
  );
}
