// Register this edition before reading its interface dictionary.
import "@/lib/i18n/zh/register";
import { memberMetadata, memberParams, memberRoute } from "@/lib/member-route";

// Hourly, so the election countdown in the masthead stays current.
export const revalidate = 3600;
export const generateStaticParams = memberParams;
type Props = { params: Promise<{ member: string }> };
export const generateMetadata = (props: Props) => memberMetadata(props, "zh");
export default function Page(props: Props) { return memberRoute(props, "zh"); }
