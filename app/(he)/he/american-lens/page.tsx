import {referenceMetadata} from "@/lib/reference/metadata";
import Abroad from "@/components/abroad/Abroad";
import { pageText } from "@/lib/i18n/page-text";
import ReferenceDocument from "@/components/reference/ReferenceDocument";
export default async function Page(){return <ReferenceDocument lang="he" path={"/american-lens"} foreword={<p className="part-jump"><a href="#abroad">{pageText("he")("If you live abroad")}</a></p>} after={<Abroad lang="he" />}/>;}

export const metadata=referenceMetadata("/american-lens","he");
