import type { AppShape, Plugin } from "fumapress";
import { defaultLocale, localeCodes } from "~/i18n";

const translatedBlog = new RegExp(
  `^/(${localeCodes.filter((code) => code !== defaultLocale).join("|")})/blog(/|$)`,
);

/** The other languages' blog index and tag pages list the same zh-TW posts, which are `noindex` there, so the lists are too. */
export function blogListingsPlugin<C extends AppShape>(): Plugin<C> {
  return {
    name: "blog-listings",
    transformPage(_data, env) {
      return env.path && translatedBlog.test(env.path) ? { noindex: true } : undefined;
    },
  };
}
