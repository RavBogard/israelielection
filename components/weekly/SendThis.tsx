"use client";
import { useState } from "react";
import { countShare } from "@/lib/usage";

/** "Send this", as under the 120 seats: a phone's own list of apps and people, or a copied link. */
export default function SendThis({ title, path }: { title: string; path: string }) {
  const [note, setNote] = useState("");
  const send = async () => {
    const url = window.location.origin + path;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ title, text: title, url }); countShare("link"); return; }
      await navigator.clipboard.writeText(url); countShare("link"); setNote("Link copied");
    } catch (e) { if ((e as Error).name !== "AbortError") setNote(url); }
  };
  return <p className="wk-send"><button type="button" className="btn" onClick={send}>Send this</button> <span role="status">{note}</span></p>;
}
