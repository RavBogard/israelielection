import WidgetPage, { widgetMetadata, widgetParams } from "@/components/embeds/WidgetPage";

// Kept for ten minutes, so a widget in a busy article costs one drawing and not one per reader.
export const revalidate = 600;
export const generateStaticParams = () => widgetParams("en");
type Props = { params: Promise<{ widget: string; item: string }> };
export const generateMetadata = (props: Props) => widgetMetadata(props, "en");
export default function Page(props: Props) { return <WidgetPage {...props} lang="en" />; }
