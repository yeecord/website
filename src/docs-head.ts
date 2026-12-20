import type { StructuredData } from "fumadocs-core/mdx-plugins/remark-structure";
import type { HeadTag } from "fumapress";
import type { Locale } from "~/i18n";
import { translator } from "~/i18n/translate";
import { breadcrumbList, faqPage, jsonLd } from "~/schema-org";

type DocsPage = { url: string; data: { title: string; seoTitle?: string } };

/** Title, breadcrumb and, for the FAQ, the questions of a docs page; `trail` runs from the docs root to the page. */
export function docsPageHead(
  locale: Locale,
  page: DocsPage,
  trail: DocsPage[],
  faq?: StructuredData,
): HeadTag[] {
  const title =
    page.data.seoTitle ??
    `${page.data.title} - ${translator(locale)("YEE 式機器龍")}`;

  return [
    { tag: "title", children: title },
    { tag: "meta", attrs: { property: "og:title", content: title } },
    ...(trail.length > 1
      ? [
          jsonLd(
            breadcrumbList(
              trail.map(({ url, data }) => ({ name: data.title, url })),
            ),
          ),
        ]
      : []),
    ...(faq ? [jsonLd(faqPage(faq))] : []),
  ];
}
