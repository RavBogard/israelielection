import {referenceMetadata} from "@/lib/reference/metadata";
import Abroad from "@/components/abroad/Abroad";
import { pageText } from "@/lib/i18n/page-text";
import ReferenceDocument from "@/components/reference/ReferenceDocument";
export default async function Page(){return <ReferenceDocument lang="ar" path={"/american-lens"} foreword={<p className="part-jump"><a href="#abroad">{pageText("ar")("If you live abroad")}</a></p>} after={<Abroad lang="ar" />}/>;}

export const metadata=referenceMetadata("/american-lens","ar");
