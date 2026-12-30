import type { Lang } from "./index";

/** A page's words by their English text; `{0}`, `{1}` are filled after translation. */
export type PageText = (english: string, ...values: (string | number)[]) => string;
export type PageDict = Record<string, string>;

export const fillText = (text: string, values: (string | number)[]) => text.replace(/\{(\d+)\}/g, (m, i: string) => (values[Number(i)] === undefined ? m : String(values[Number(i)])));
/** For a client component: the server hands it only the strings it shows (`pageDict`), never whole languages. */
export const textFrom = (dict: PageDict): PageText => (english, ...values) => fillText(dict[english] ?? english, values);
/** The separator in a list of names. */
export const comma = (lang: Lang) => ({ ar: "، ", fa: "، ", zh: "、" } as Partial<Record<Lang, string>>)[lang] ?? ", ";
