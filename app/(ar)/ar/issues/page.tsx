import ReferenceHub from "@/components/reference/ReferenceHub";
import {hubMetadata} from "@/lib/reference/metadata";
export const metadata=hubMetadata("/issues","ar");
export default function Page(){return <ReferenceHub kind="reference" lang="ar" id="/issues/"/>;}
