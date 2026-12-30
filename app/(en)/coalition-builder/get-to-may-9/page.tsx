import May9Page, { may9Metadata, type May9Props } from "@/components/pages/May9Page";

export const generateMetadata = (props: May9Props) => may9Metadata(props, "en");
export default function Page(props: May9Props) {
  return <May9Page {...props} lang="en" />;
}
