import ReferenceHub from "@/components/reference/ReferenceHub";
import {hubMetadata} from "@/lib/reference/metadata";
export const metadata=hubMetadata("/issues","fr");
export default function Page(){return <ReferenceHub kind="reference" lang="fr" id="/issues/"/>;}
