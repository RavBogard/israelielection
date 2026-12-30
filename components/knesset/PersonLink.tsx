import Link from "next/link";
import { editionPath, type Lang } from "@/lib/i18n";
import { memberPath, nameIn, type Named } from "@/lib/knesset-people";
import type { Member } from "@/lib/knesset";

/** A person's name in the edition, linked to their page when they have sat in this Knesset. */
export default function PersonLink({ person, member, lang }: { person: Named; member: Member | null | undefined; lang: Lang }) {
  const name = nameIn(person, lang), text = <bdi lang={name.lang}>{name.text}</bdi>;
  return member ? <Link href={editionPath(memberPath(member), lang)!} prefetch={false}>{text}</Link> : text;
}
