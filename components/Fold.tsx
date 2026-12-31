"use client";
import { type ReactNode, useEffect, useRef } from "react";
import "./fold.css";

/**
 * A part of a page that stays shut until a reader opens it. A link to it, or to anything inside it, opens it and scrolls
 * there: browsers do that by themselves only when the address is typed, and not all of them.
 */
export default function Fold({ id, title, note, children }: { id: string; title: string; note?: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const reveal = () => {
      const h = decodeURIComponent(location.hash.slice(1)), at = h ? document.getElementById(h) : null, el = ref.current;
      if (!at || !el?.contains(at) || (el.open && at === el)) return;
      el.open = true;
      requestAnimationFrame(() => at.scrollIntoView({ block: "start" }));
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);
  return (
    <details ref={ref} id={id} className="fold">
      <summary><h2>{title}</h2>{note && <span>{note}</span>}</summary>
      <div className="fold-in">{children}</div>
    </details>
  );
}
