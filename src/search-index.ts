import type { Locale } from "./i18n/locales";

export function searchIndexPath(locale: Locale) {
  return `/api/search/${locale}.json`;
}
