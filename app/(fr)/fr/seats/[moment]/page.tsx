import "@/lib/i18n/fr/register";
import SeatsPage, { seatsMetadata, type SeatsProps } from "@/components/pages/SeatsPage";

/** No generateStaticParams: on the live site this page reads the seat count on each request, and Next answers a prebuilt page that does so with a 500. */
export const revalidate = 3600;

export const generateMetadata = (props: SeatsProps) => seatsMetadata(props, "fr");
export default function Page(props: SeatsProps) {
  return <SeatsPage {...props} lang="fr" />;
}
