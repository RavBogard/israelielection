import "@/lib/i18n/fa/register";
import SeatsPage, { seatsMetadata, type SeatsProps } from "@/components/pages/SeatsPage";

/** Each moment is built the first time someone opens it, and again each hour. */
export const revalidate = 3600;
export const generateStaticParams = () => [];

export const generateMetadata = (props: SeatsProps) => seatsMetadata(props, "fa");
export default function Page(props: SeatsProps) {
  return <SeatsPage {...props} lang="fa" />;
}
