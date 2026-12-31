import {editionPath,type Lang} from "@/lib/i18n";
import {localizedAlternates} from "@/lib/canonical";
import {referenceText} from "@/lib/i18n/reference";
import {translatedReference} from "./catalog";
import {referenceTitle} from "./title";
import type {Metadata} from "next";
import {alternates} from "@/lib/canonical";
import {archiveEdition,canonicalEditionId} from "@/lib/archive-editions";
import {electionById} from "@/lib/political-record/elections";
import {locale} from "@/lib/i18n";
import {ARCHIVE} from "@/lib/i18n/campaign-archive";
import {sectionTitle} from "@/components/reference/ReferenceList";
/** A section's index page in a translated edition ("/issues"), under its own heading. */
export const hubMetadata=(path:string,lang:Lang):Metadata=>({title:sectionTitle(path,lang),alternates:localizedAlternates(editionPath(path,lang)!)});
/** /elections/<id>: each edition is told apart by its month and year, since 2019 had two. */
export function electionMetadata(ref:string,lang:Lang):Metadata{
 const id=canonicalEditionId(ref);
 if(!id)return {};
 const archive=archiveEdition(id),day=archive?.electionDay??electionById(id)!.electionDay,path=`/elections/${id}`;
 const when=new Intl.DateTimeFormat(locale(lang),{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(`${day}T12:00:00Z`));
 if(lang!=="en")return {title:archive?`${referenceText(lang).elections}: ${when}`:ARCHIVE[lang].title,alternates:localizedAlternates(editionPath(path,lang)!)};
 return archive
  ?{title:`Israel's ${when} election: results and the government after it`,description:`Votes and Knesset seats for each party in Israel's ${when} election, with turnout and what followed.${archive.government?` ${archive.government.text}`:""}`,alternates:alternates(path)}
  :{title:ARCHIVE.en.title,description:"The record of Israel's 2026 election campaign: the polls and how close each came, our forecast, and every list on the ballot.",alternates:alternates(path)};
}
export function referenceMetadata(sourcePath:string,lang:Lang,canonicalPath=sourcePath){
 const selected=translatedReference(sourcePath,lang),ready=selected?.state==="original"||selected?.state==="ready";
 return {title:selected?referenceTitle(selected.source,lang):referenceText(lang).pending,alternates:localizedAlternates(editionPath(canonicalPath,lang)!),...(!ready?{robots:{index:false,follow:true}}:{})};
}
