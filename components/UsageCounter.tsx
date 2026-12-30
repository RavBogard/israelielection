"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { countPage, countTool, toolOf } from "@/lib/usage";

/** Listens for use of any control inside an element marked data-usage. Mounted only where analytics is allowed. */
export default function UsageCounter() {
  const pathname = usePathname();
  useEffect(() => {
    // The tag loads after the page does and writes its visit cookie then, so wait before asking whether this is a return.
    const timer = setTimeout(() => countPage(pathname), 4000);
    return () => clearTimeout(timer);
  }, [pathname]);
  useEffect(() => {
    const act = (event: Event) => {
      const tool = toolOf(event.target);
      if (tool) countTool(tool);
    };
    // Focusing a field is a click on it, not a use of the tool: fields count when they change.
    const click = (event: Event) => {
      if (event.target instanceof Element && !event.target.closest("select, input, textarea")) act(event);
    };
    document.addEventListener("click", click, true);
    document.addEventListener("change", act, true);
    return () => {
      document.removeEventListener("click", click, true);
      document.removeEventListener("change", act, true);
    };
  }, []);
  return null;
}
