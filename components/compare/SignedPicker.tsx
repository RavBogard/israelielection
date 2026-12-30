"use client";
import { useEffect, useState, type ReactNode } from "react";

/** One party's panel at a time. The panels are rendered on the server; the choice lives in the address (#signed-dem). */
export default function SignedPicker({ label, parties }: { label: string; parties: { id: string; name: ReactNode; panel: ReactNode }[] }) {
  const [on, setOn] = useState(parties[0].id);
  useEffect(() => {
    const read = () => {
      const id = window.location.hash.replace(/^#signed-/, "");
      if (parties.some((p) => p.id === id)) setOn(id);
    };
    const frame = requestAnimationFrame(read);
    window.addEventListener("hashchange", read);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", read); };
  }, [parties]);
  const pick = (id: string) => { setOn(id); window.history.replaceState(window.history.state, "", `#signed-${id}`); };
  return (
    <>
      <div className="sg-pick" role="group" aria-label={label}>
        {parties.map((p) => <button key={p.id} type="button" aria-pressed={on === p.id} aria-controls={`signed-${p.id}`} onClick={() => pick(p.id)}>{p.name}</button>)}
      </div>
      {parties.map((p) => <div key={p.id} id={`signed-${p.id}`} hidden={on !== p.id}>{p.panel}</div>)}
    </>
  );
}
