/**
 * Where each article sends its reader next: the same links for everyone, chosen by hand. An article already lists the
 * rest of its own section beside the text, so most of these lead to another section, the tool or the page where the
 * subject is decided now. A test checks that every path is a page and that every article has an entry.
 */
export const RELATED_PAGES: Readonly<Record<string, readonly string[]>> = {
  "/issues/courts": ["/government", "/compare", "/communities/secular"],
  "/issues/economy": ["/government/how-it-could-end", "/compare", "/communities/russian-speakers"],
  "/issues/haredi-draft": ["/government/how-it-could-end", "/communities/haredim", "/compare"],
  "/issues/palestinian-state": ["/issues/west-bank", "/communities/palestinian-citizens", "/compare"],
  "/issues/religion-state": ["/communities/haredim", "/abroad", "/compare"],
  "/issues/war-hostages": ["/timeline", "/government", "/compare"],
  "/issues/west-bank": ["/communities/settlers", "/government", "/compare"],
  "/communities/druze": ["/communities/palestinian-citizens", "/vote-map", "/how-it-works/who-votes"],
  "/communities/ethiopian-israelis": ["/issues/economy", "/issues/religion-state", "/vote-map"],
  "/communities/haredim": ["/issues/haredi-draft", "/issues/religion-state", "/parties"],
  "/communities/masorti": ["/issues/religion-state", "/parties", "/vote-map"],
  "/communities/palestinian-citizens": ["/how-it-works/who-votes", "/parties", "/vote-map"],
  "/communities/religious-zionists": ["/issues/west-bank", "/communities/settlers", "/parties"],
  "/communities/russian-speakers": ["/issues/religion-state", "/party-history", "/vote-map"],
  "/communities/secular": ["/issues/courts", "/issues/religion-state", "/vote-map"],
  "/communities/settlers": ["/issues/west-bank", "/communities/religious-zionists", "/vote-map"],
  "/how-it-works/forming-a-government": ["/government", "/how-it-works/minority-government", "/coalition-builder"],
  "/how-it-works/minority-government": ["/government/how-it-could-end", "/how-it-works/forming-a-government", "/coalition-builder"],
  "/how-it-works/seats": ["/results", "/parliament", "/coalition-builder"],
  "/how-it-works/voting": ["/results", "/vote-map", "/glossary"],
  "/how-it-works/who-votes": ["/how-it-works/voting", "/communities/palestinian-citizens", "/vote-map"],
  "/american-lens": ["/government", "/abroad", "/parties"],
  "/about": ["/this-week", "/corrections", "/how-it-works"],
};
