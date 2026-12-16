import type { StructuredData } from "fumadocs-core/mdx-plugins/remark-structure";
import type { HeadTag } from "fumapress";
import { canonicalUrl, domain } from "~/config";
import type { Locale } from "~/i18n";
import { translator } from "~/i18n/translate";

/** A schema.org JSON-LD script, with `<` escaped so no field can close the element. */
export function jsonLd(data: object): HeadTag {
  return {
    tag: "script",
    attrs: { type: "application/ld+json" },
    children: JSON.stringify({ "@context": "https://schema.org", ...data }).replaceAll(
      "<",
      "\\u003c",
    ),
  };
}

export const organization = {
  "@type": "Organization",
  "@id": `${domain}/#organization`,
  name: "Yeecord",
  url: domain,
  logo: `${domain}/icon.png`,
  sameAs: ["https://github.com/yeecord", "https://discord.gg/yeecord"],
};

/** The home page: who runs the site, the site's names for Google's site name, and the bot itself. */
export function homeGraph(locale: Locale, url: string, description: string) {
  const t = translator(locale);

  return {
    "@graph": [
      organization,
      {
        "@type": "WebSite",
        name: t("YEE 式機器龍"),
        alternateName: ["Yeecord", "YEE式機器龍", "機器龍"],
        url,
        inLanguage: locale,
        publisher: { "@id": organization["@id"] },
      },
      {
        "@type": "SoftwareApplication",
        name: t("YEE 式機器龍"),
        alternateName: "Yeecord",
        description,
        url,
        applicationCategory: "CommunicationApplication",
        operatingSystem: "Discord",
        offers: { "@type": "Offer", price: "0", priceCurrency: "TWD" },
        publisher: { "@id": organization["@id"] },
      },
    ],
  };
}

// https://developers.google.com/search/docs/appearance/structured-data/breadcrumb
export function breadcrumbList(trail: { name: string; url: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map(({ name, url }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: canonicalUrl(url),
    })),
  };
}

/** Each `##` heading of a page is a question, the paragraphs under it its answer. */
export function faqPage({ headings, contents }: StructuredData) {
  return {
    "@type": "FAQPage",
    mainEntity: headings.flatMap(({ id, content }) => {
      const answer = contents
        .filter((block) => block.heading === id)
        .map((block) =>
          block.content
            .replaceAll(/<Cmd name="([^"]+)"\s*\/>/g, "/$1")
            .replaceAll(/<[^>]+>|[*`]/g, ""),
        )
        .join("\n");

      return answer
        ? [
            {
              "@type": "Question",
              name: content.replaceAll("`", ""),
              acceptedAnswer: { "@type": "Answer", text: answer },
            },
          ]
        : [];
    }),
  };
}
