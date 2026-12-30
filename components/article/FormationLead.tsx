import Link from "next/link";
import "@/components/government.css";
import FormationClock from "@/components/government/FormationClock";
import formationJson from "@/data/formation.json";
import type { Formation } from "@/lib/formation";
import { MAJORITY } from "@/lib/coalition";
import { finalResult } from "@/lib/final-result";
import { mediumDate } from "@/lib/format";
import { governmentInOffice as g, seatsOf } from "@/lib/government-in-office";
import { currentElection } from "@/lib/political-record/elections";

/** The 2026 formation, from the election record in data/timeline-26.json: Herzog gave Eisenkot the mandate, and he reported a government. */
const TASKED = "2026-11-08", FORMED = "2026-12-06";

/** The forming-a-government guide opens with the formation clock in days the process, step by step, on one axis. Once a government is in office it opens with how that one came about. */
export default function FormationLead() {
  const steps = (formationJson as unknown as Formation).milestones.filter((m) => m.id !== "new-election");
  if (g.electionId === currentElection().id && finalResult.election === currentElection().electionDay)
    return (
      <div className="gov lead-gov">
        <FormationClock steps={steps} published={finalResult.certified} today={g.sworn} numbered={false} actual={{ title: "The 2026 government was sworn in", tasked: TASKED, formed: FORMED, sworn: g.sworn }} />
        <p className="fig-src lead-more">
          Dates checked {mediumDate(g.checked)}. The coalition held {seatsOf("coalition")} seats that day, below {MAJORITY}, with {seatsOf("support")} more in support from outside. See <Link href="/government">the government in office</Link>.
        </p>
      </div>
    );
  return (
    <div className="gov lead-gov">
      <FormationClock steps={steps} published={null} today="" numbered={false} />
      <p className="fig-src lead-more">
        Once the official results are published, the <Link href="/government">government page</Link> shows this clock with calendar dates.
      </p>
    </div>
  );
}
