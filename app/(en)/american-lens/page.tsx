import { sectionMeta } from "@/lib/page-meta";
import Abroad from "@/components/abroad/Abroad";
import ArticleShell from "@/components/article/ArticleShell";
import Body, { meta } from "@/content/american-lens.mdx";

export const metadata = sectionMeta("/american-lens");

export default function Page() {
  return <ArticleShell meta={meta} Body={Body} section={{ href: "/issues", title: "Issues" }} current="/american-lens" foreword={<p className="part-jump"><a href="#abroad">If you live abroad</a></p>} wide={<Abroad />} />;
}
