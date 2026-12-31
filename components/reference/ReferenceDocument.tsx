import type {ReactNode} from "react";
import Link from "next/link";
import {notFound} from "next/navigation";
import {editionPath,type Lang} from "@/lib/i18n";
import {referenceText} from "@/lib/i18n/reference";
import {resourcesText} from "@/lib/i18n/resources";
import {translatedReference} from "@/lib/reference/catalog";
import {loadCommunity,loadGuide,loadIssue} from "@/lib/content";
import type {CommunitySlug,GuideSlug,IssueSlug} from "@/lib/articles";
import ArticleShell from "../article/ArticleShell";
import CommunityGovernment from "../communities/CommunityGovernment";
import CommunityCount from "../communities/CommunityCount";
import TranslatedBody from "./TranslatedBody";
import {IssueAgreements} from "../government/Agreements";
import {referenceTitle} from "@/lib/reference/title";
import RelatedLinks from "./RelatedLinks";
import "../article/article.css";
import "./reference.css";

export default async function ReferenceDocument({path,lang,title,introduction,foreword,after}:{path:string;lang:Lang;title?:string;introduction?:ReactNode;/** Set between the title and the text. */foreword?:ReactNode;/** Set after the article, before its source note. */after?:ReactNode}) {
 const selected=translatedReference(path,lang),t=referenceText(lang);if(!selected)notFound();
 // What the government in office agreed on the issue, or how a community's towns stand to the government, set above the page's campaign-era text as on the English page.
 const agreed=foreword??(path.startsWith("/issues/")?<IssueAgreements issue={path.split("/").at(-1)! as IssueSlug} lang={lang}/>:path.startsWith("/communities/")?<CommunityGovernment slug={path.split("/").at(-1)!} lang={lang}/>:undefined);
 if(selected.state==="original"){
  const slug=path.split("/").at(-1)!;
  const mod=path.startsWith("/issues/")?await loadIssue(slug as IssueSlug):path.startsWith("/communities/")?await loadCommunity(slug as CommunitySlug):path.startsWith("/how-it-works/")?await loadGuide(slug as GuideSlug):path==="/about"?await import("@/content/about.mdx"):await import("@/content/american-lens.mdx");
  return <><ArticleShell meta={mod.meta} Body={mod.default} section={{href:"/search#pages",title:resourcesText(lang).title}} current={path} foreword={introduction??agreed} after={after??(path.startsWith("/communities/")?<CommunityCount slug={path.split("/").at(-1)!} lang={lang}/>:undefined)}/></>;
 }
 return <div className="wrap article-page reference-page"><nav><Link href={editionPath("/resources",lang)!}>{resourcesText(lang).title}</Link></nav>{title&&selected.state!=="ready"&&<h1>{title}</h1>}{introduction}{selected.state==="ready"?<><TranslatedBody source={selected.source} translation={selected.translation} lang={lang} title={title} foreword={agreed}/></>:<>{!title&&<header className="page-head"><h1 className="ph-title">{referenceTitle(selected.source,lang)}</h1></header>}{agreed}<h2>{selected.state==="withdrawn"?t.withdrawn:t.pending}</h2><p>{selected.state==="withdrawn"?t.withdrawnNote:t.pendingNote}</p></>}{path.startsWith("/communities/")&&<CommunityCount slug={path.split("/").at(-1)!} lang={lang}/>}{after}<p>{t.sourceTitle}: <a href={selected.source.path+"?original=en"} hrefLang="en" lang="en" dir="ltr">{selected.source.title}</a></p><p><a href={selected.source.path+"?original=en"} hrefLang="en">{t.original}</a></p><details><summary>{t.revision}</summary><code>{selected.source.revision}</code></details><RelatedLinks path={path} lang={lang}/></div>;
}
