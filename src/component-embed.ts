import type { AppShape, HeadTag, Plugin } from "fumapress";
import { canonicalUrl, domain } from "~/config";
import { type Locale, staticPath, toLocale } from "~/i18n";
import { translator } from "~/i18n/translate";

const accent = 0x32d34c;
const avatar = `${domain}/brand/yeecord/avatar-256.png`;
const limit = 3000;

/** What the card of a page shows. */
export type EmbedCard = {
  locale: Locale;
  path: string;
  title: string;
  description?: string;
  cover?: string;
};

/** Where the card of the page at `path` is served, beside the page as its Open Graph image is. */
function embedPath(path: string) {
  return path === "/"
    ? "/index.embed.json"
    : `${path.replace(/\/$/, "")}.embed.json`;
}

/**
 * The head tag that points Discord at the card of the page at `path`. Discord reads it only inside `<head>`, where React
 * hoists a `<link>` but not a `<script>`, so the card is linked rather than inlined.
 * https://docs.discord.com/developers/link-previews/component-embeds
 */
export function embedLink(path: string): HeadTag {
  return {
    tag: "link",
    attrs: {
      rel: "discord:component-embed",
      type: "application/json",
      href: `${domain}${embedPath(path)}`,
    },
  };
}

/** The static route serving the card, as `createApi` takes it. */
export function embedRoute(card: EmbedCard) {
  return {
    path: embedPath(card.path),
    render: "static",
    GET: () => embedResponse(card),
  } as const;
}

function embedResponse({ locale, path, title, description, cover }: EmbedCard) {
  const t = translator(locale);
  const url = canonicalUrl(path);
  const install = canonicalUrl(staticPath(locale, "/install"));
  const payload = {
    component: {
      type: 17,
      accent_color: accent,
      components: [
        {
          type: 9,
          components: [
            {
              type: 10,
              content: `## [${title}](${url})${description ? `\n${description}` : ""}`,
            },
          ],
          accessory: { type: 11, media: { url: avatar } },
        },
        ...(cover ? [{ type: 12, items: [{ media: { url: cover } }] }] : []),
        ...(url === install
          ? []
          : [
              {
                type: 1,
                components: [
                  { type: 2, style: 5, label: t("安裝機器人"), url: install },
                ],
              },
            ]),
      ],
    },
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json).length;

  if (bytes > limit) {
    throw new Error(
      `The component embed of ${path} is ${bytes} bytes, over Discord's ${limit}`,
    );
  }
  return new Response(json, {
    headers: { "Content-Type": "application/json" },
  });
}

/** A Discord card for every docs, blog and legal page; the static pages add theirs in `localizedPagesPlugin`. */
export function componentEmbedPlugin<C extends AppShape>(): Plugin<C> {
  return {
    name: "component-embed",
    head({ page }) {
      return page ? [embedLink(page.url)] : undefined;
    },
    async routes({ createApi }) {
      const source = await this.getLoader();

      for (const lang of this.languages) {
        for (const page of source.getPages(lang)) {
          createApi(
            embedRoute({
              locale: toLocale(page.locale),
              path: page.url,
              title: page.data.title ?? "Yeecord",
              description: page.data.description,
              cover:
                page.type === "blog"
                  ? `${canonicalUrl(page.url)}.webp`
                  : undefined,
            }),
          );
        }
      }
    },
  };
}
