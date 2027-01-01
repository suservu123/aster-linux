// Which language Steam is in, and the text written for it.
// To add a language: copy ../lang/en.json to ../lang/<code>.json, translate it, and add it to FILES.
//
// Used by: ../controller/labWords.ts, ./i18n.ts, ./prefs.ts, ./settings.ts, ./store.ts, ./words.ts,
//   ../pages/settings/Appearance.tsx

import en from "../lang/en.json" with { type: "json" };
import vi from "../lang/vi.json" with { type: "json" };
import de from "../lang/de.json" with { type: "json" };
import es from "../lang/es.json" with { type: "json" };
import fr from "../lang/fr.json" with { type: "json" };
import it from "../lang/it.json" with { type: "json" };
import ja from "../lang/ja.json" with { type: "json" };
import ko from "../lang/ko.json" with { type: "json" };
import ptBR from "../lang/pt-BR.json" with { type: "json" };
import ru from "../lang/ru.json" with { type: "json" };
import zhCN from "../lang/zh-CN.json" with { type: "json" };

type Text = typeof en;
const FILES: Record<string, { [Part in keyof Text]?: Partial<Text[Part]> }> = {
  vi,
  fr,
  de,
  es,
  it,
  ru,
  ja,
  ko,
  "pt-BR": ptBR,
  pt: ptBR,
  "zh-CN": zhCN,
};

/** Steam's own choice comes first; the browser's is for the demo and the tests, which have no Steam. */
export function localeOf(steam: unknown, browser: string | undefined): string {
  for (const code of [steam, browser]) {
    try {
      if (typeof code === "string") return Intl.getCanonicalLocales(code)[0];
    } catch {
      // not a language code: try the next one
    }
  }
  return "en";
}

/** What can be chosen in the settings; the first, empty one follows Steam. */
export const LANGUAGES = ["", "vi", "en", "fr", "de", "es", "pt-BR", "it", "ru", "zh-CN", "ja", "ko"];
/** Each language under its own name, in the order of LANGUAGES after the first. */
export const NAMES = [
  "Tiếng Việt",
  "English",
  "Français",
  "Deutsch",
  "Español",
  "Português",
  "Italiano",
  "Русский",
  "简体中文",
  "日本語",
  "한국어",
];

const ownLocale = () =>
  localeOf(
    (globalThis as { LocalizationManager?: { m_rgLocalesToUse?: string[] } }).LocalizationManager
      ?.m_rgLocalesToUse?.[0],
    globalThis.navigator?.language,
  );

export let locale = ownLocale();

/** One part of the text in a language; a sentence its file does not have stays English. */
export function textFor<Part extends keyof Text>(part: Part, code: string): Text[Part] {
  const own = FILES[code] ?? FILES[code.split("-")[0]];
  return { ...en[part], ...own?.[part] };
}

const live: [keyof Text, Record<string, string>][] = [];
/** The text in use. The same object is refilled when the language changes, so keep it and read from it late. */
export function text<Part extends keyof Text>(part: Part): Text[Part] {
  const lines = textFor(part, locale);
  live.push([part, lines as Record<string, string>]);
  return lines;
}

/** A chosen language, or "" to follow Steam again. */
export function setLanguage(chosen: string) {
  const next = chosen || ownLocale();
  if (next === locale) return;
  locale = next;
  for (const [part, lines] of live) {
    for (const key in lines) delete lines[key];
    Object.assign(lines, textFor(part, next));
  }
}

// The names Steam's store uses for the languages above, and for Traditional Chinese, which it also writes.
const STORE: Record<string, string> = {
  vi: "vietnamese",
  fr: "french",
  de: "german",
  es: "spanish",
  "es-419": "latam",
  it: "italian",
  ru: "russian",
  ja: "japanese",
  ko: "koreana",
  pt: "portuguese",
  "pt-BR": "brazilian",
  "zh-CN": "schinese",
  "zh-TW": "tchinese",
};

/** The language to ask Steam's store for a description in. */
export const storeLanguage = (code: string) => STORE[code] ?? STORE[code.split("-")[0]] ?? "english";
