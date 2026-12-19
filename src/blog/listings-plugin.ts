import type { AppShape, Plugin } from "fumapress";
import { defaultLocale, localeCodes } from "~/i18n";

const otherLocales = localeCodes
  .filter((code) => code !== defaultLocale)
  .join("|");
const unindexed = new RegExp(
  `^(/(${otherLocales})/blog(/|$)|/[^/]+/blog/tags(/|$))`,
);

/**
 * Tag pages only repeat post titles, and the other languages' blog lists show the same zh-TW posts, which are
 * `noindex` there, so all of them stay out of search and the sitemap.
 */
export function blogListingsPlugin<C extends AppShape>(): Plugin<C> {
  return {
    name: "blog-listings",
    transformPage(_data, env) {
      return env.path && unindexed.test(env.path)
        ? { noindex: true }
        : undefined;
    },
  };
}
