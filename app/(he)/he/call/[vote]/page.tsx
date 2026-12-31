import "@/lib/i18n/he/register";
import type { Metadata } from "next";
import CallPage, { callMetadata, callParams } from "@/components/pages/CallPage";

/** Hourly, so that a vote whose last day has passed stops taking calls. */
export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = callParams;
type Props = { params: Promise<{ vote: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => callMetadata((await params).vote, "he");
export default async function Page({ params }: Props) {
  return <CallPage vote={(await params).vote} lang="he" />;
}
