import { referenceReadModel } from "@/lib/reference/read-model";
import { referenceText } from "@/lib/i18n/reference";
import type { Lang } from "@/lib/i18n";
import QualifiedRecords from "./QualifiedRecords";

/** Sourced policy records (the price index, measured commitments) on the Issues page; nothing while there are none. */
export default async function PolicyRecords({ lang }: { lang: Lang }) {
  const { global } = await referenceReadModel();
  if (!global.indicators.length && !global.commitments.length) return null;
  return (
    <details>
      <summary>{referenceText(lang).evidence}</summary>
      <QualifiedRecords global={global} lang={lang} view="policies" />
    </details>
  );
}
