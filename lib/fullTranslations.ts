// Full-site translation dictionaries keyed by the exact English source string.
// English is the main/default language; selecting another language translates
// the whole public site and portals, and switching back restores English.
// Dictionaries are loaded on demand so English visitors download none of them.
const LOADERS: Record<string, () => Promise<{ default: Record<string, string> }>> = {
  ar: () => import("./translations/ar.json"),
  ur: () => import("./translations/ur.json"),
  hi: () => import("./translations/hi.json"),
  tr: () => import("./translations/tr.json"),
  de: () => import("./translations/de.json"),
  fr: () => import("./translations/fr.json"),
  es: () => import("./translations/es.json"),
  ro: () => import("./translations/ro.json"),
  bg: () => import("./translations/bg.json"),
  sr: () => import("./translations/sr.json"),
};

const cache: Record<string, Record<string, string>> = {};

export async function loadFullTranslations(
  lang: string
): Promise<Record<string, string>> {
  if (!LOADERS[lang]) return {};
  if (!cache[lang]) cache[lang] = (await LOADERS[lang]()).default;
  return cache[lang];
}
