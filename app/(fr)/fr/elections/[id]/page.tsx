import ReferenceHub from "@/components/reference/ReferenceHub";
import {electionMetadata} from "@/lib/reference/metadata";
export async function generateMetadata({params}:{params:Promise<{id:string}>}){return electionMetadata((await params).id,"fr");}
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;return <ReferenceHub kind="edition" lang="fr" id={id}/>;}
