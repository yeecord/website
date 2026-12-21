import type { HeadTag, WakuAppShape, WakuPlugin } from "fumapress";
import type { FC } from "react";
import { BrandingPage } from "~/branding/page";
import { embedLink, embedRoute } from "~/component-embed";
import { canonicalUrl, domain } from "~/config";
import { homeGraph, jsonLd } from "~/schema-org";
import { DashboardPage } from "~/dashboard/page";
import { HomePage } from "~/home/page";
import {
  defaultLocale,
  type Locale,
  localeCodes,
  locales,
  staticPath,
} from "~/i18n";
import { type Phrase, translator } from "~/i18n/translate";
import { InstallPage } from "~/install/page";
import { LoginPage } from "~/login/page";

/** Static pages that exist in every language. The default language is served from src/pages, the rest are generated here. */
const pages = [
  {
    path: "/",
    component: HomePage,
    title: "YEE 式機器龍｜Discord 管理與小遊戲機器人",
    description:
      "YEE 式機器龍是免費的 Discord 機器人，身分組選單、動態語音、歡迎訊息、抽獎和投票幫你管好伺服器，還能和群友組隊打鳶妖冒險。已有 35 萬個伺服器安裝。",
  },
  {
    path: "/install",
    component: InstallPage,
    title: "安裝 YEE 式機器龍",
    description:
      "把機器龍加進 Discord 伺服器，或裝到自己的帳號，在私訊裡和朋友投票",
  },
  {
    path: "/branding",
    component: BrandingPage,
    title: "YEE 式機器龍品牌素材",
    description:
      "下載 YEE 式機器龍的頭像、字標和角色圖，也看看配色、各環境的版本和使用規範。",
  },
  {
    path: "/dashboard",
    component: DashboardPage,
    title: "伺服器設定",
    description: "登入後可以看每個伺服器開了哪些功能、哪些出了問題。",
    noindex: true,
  },
  {
    path: "/login",
    component: LoginPage,
    title: "伺服器設定",
    description: "登入後可以看每個伺服器開了哪些功能、哪些出了問題。",
    noindex: true,
  },
] as const satisfies readonly {
  path: string;
  component: FC<{ locale: Locale }>;
  title: Phrase;
  description: Phrase;
  noindex?: true;
}[];

const siteImage = `${domain}/opengraph-image.png`;

/** The `pages` entry a path serves, with the language its prefix names. */
function pageAt(path: string) {
  const [, first = "", ...rest] = path.split("/");
  const locale = localeCodes.find((code) => code === first);
  const bare = locale ? `/${rest.join("/")}` : path;
  const page = pages.find((page) => page.path === bare);

  return page && { page, locale: locale ?? defaultLocale };
}

/** Title, description, canonical and `hreflang` links, and the Discord card of a static page, whose default language lives at the bare path. */
export function staticPageHead(path: string): HeadTag[] | undefined {
  const found = pageAt(path);

  if (!found) {
    return;
  }

  const { page, locale } = found;
  const t = translator(locale);
  const href = (code: Locale) =>
    canonicalUrl(staticPath(code, page.path === "/" ? "" : page.path));
  const canonical = href(locale);
  const title = t(page.title);
  const description = t(page.description);

  return [
    { tag: "title", children: title },
    { tag: "meta", attrs: { name: "description", content: description } },
    { tag: "meta", attrs: { property: "og:title", content: title } },
    {
      tag: "meta",
      attrs: { property: "og:description", content: description },
    },
    { tag: "meta", attrs: { property: "og:image", content: siteImage } },
    { tag: "link", attrs: { rel: "canonical", href: canonical } },
    { tag: "meta", attrs: { property: "og:url", content: canonical } },
    ...localeCodes.map((code): HeadTag => ({
      tag: "link",
      attrs: {
        rel: "alternate",
        hreflang: locales[code].hreflang,
        href: href(code),
      },
    })),
    {
      tag: "link",
      attrs: {
        rel: "alternate",
        hreflang: "x-default",
        href: href(defaultLocale),
      },
    },
    embedLink(staticPath(locale, page.path === "/" ? "" : page.path)),
    ...(page.path === "/"
      ? [jsonLd(homeGraph(locale, canonical, description))]
      : []),
  ];
}

// The default language is served from src/pages at the bare path and keeps a
// prefixed copy so the built-in language switch, which only swaps the first
// segment, lands on a real route; _redirects sends hard requests for it back to
// the bare path.
export function localizedPagesPlugin<C extends WakuAppShape>(): WakuPlugin<C> {
  return {
    name: "localized-pages",
    // Read by core's head and sitemap: `noindex` pages stay out of both, and the
    // default language's prefixed copy leaves the sitemap to its bare canonical path.
    transformPage(_data, env) {
      const found = env.path ? pageAt(env.path) : undefined;

      if (!found) {
        return;
      }

      if ("noindex" in found.page) {
        return { noindex: found.page.noindex };
      }

      if (found.locale === defaultLocale && env.path !== found.page.path) {
        return { sitemap: false };
      }
    },
    routes({ createApi }) {
      for (const locale of localeCodes) {
        const t = translator(locale);

        for (const page of pages) {
          createApi(
            embedRoute({
              locale,
              path: staticPath(locale, page.path === "/" ? "" : page.path),
              title: t(page.title),
              description: t(page.description),
              cover: page.path === "/" ? siteImage : undefined,
            }),
          );
        }
      }
    },
    waku: {
      createPages({ createPage }) {
        for (const locale of localeCodes) {
          for (const { path, component: Page } of pages) {
            createPage({
              render: "static",
              path,
              lang: locale,
              component: () => <Page locale={locale} />,
            });
          }
        }
      },
    },
  };
}
