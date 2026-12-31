import type { ReactNode } from "react";
import { isRtl, type Lang } from "@/lib/i18n";
import "@/components/embed.css";

/**
 * Runs before the widget paints. It sets the colours the host page asked for (light unless ?theme= says otherwise, since a
 * dark box on a white article looks broken), tells the page around it how tall the widget is, in our own words
 * (public/embed.js) and in WordPress's (wp-includes/js/wp-embed.js, which passes a secret in the address), and names the
 * site a reader tapped through from. It stores nothing and sends nothing to us.
 */
const SCRIPT = `(function(){var d=document,r=d.documentElement,t=new URLSearchParams(location.search).get("theme"),s=(/secret=([A-Za-z0-9]+)/.exec(location.hash)||[])[1],last=0;
if(t!=="auto")r.setAttribute("data-theme",t==="dark"?"dark":"light");
if(parent===window)return;
function tell(){var e=d.querySelector(".embed-page");if(!e)return;var h=Math.ceil(e.getBoundingClientRect().height);if(!h||h===last)return;last=h;parent.postMessage({source:"israelvotes",height:h},"*");if(s)parent.postMessage({message:"height",value:h,secret:s},"*")}
addEventListener("message",function(e){var m=e.data;if(e.source===parent&&m&&(m.message==="ready"||m.source==="israelvotes")){last=0;tell()}});
function start(){tell();if(window.ResizeObserver)new ResizeObserver(tell).observe(d.querySelector(".embed-page"))}
d.readyState==="loading"?d.addEventListener("DOMContentLoaded",start):start();addEventListener("load",tell);
d.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-out]");if(!a)return;try{var u=new URL(a.href);u.searchParams.set("utm_content",new URL(d.referrer).hostname);a.href=u.href}catch(x){}if(s){e.preventDefault();parent.postMessage({message:"link",value:a.href,secret:s},"*")}})})()`;

/** The box around every embed. */
export default function EmbedFrame({ lang, className, children }: { lang: Lang; className?: string; children: ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
      <div className={`embed-page${className ? ` ${className}` : ""}`} lang={lang} dir={isRtl(lang) ? "rtl" : "ltr"}>{children}</div>
    </>
  );
}
