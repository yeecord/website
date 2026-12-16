import Link from "fumadocs-core/link";
import { Banner } from "fumadocs-ui/components/banner";
import type { AppShape, Plugin } from "fumapress";
import { ArrowRightIcon } from "lucide-react";
import { contentPath, type Locale, toLocale } from "~/i18n";
import { translator } from "~/i18n/translate";

function Announcement({ locale }: { locale: Locale }) {
  const t = translator(locale);

  return (
    <Banner id="yeecord-rewrite">
      <Link
        href={contentPath(locale, "/blog/yeecord-rewrite")}
        className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
      >
        {t("YEE 式機器龍整個重寫了，看看改了什麼")}
        <ArrowRightIcon className="size-3.5" />
      </Link>
    </Banner>
  );
}

/** 每一頁頂端的公告，連到改版文章，關掉之後不會再出現 */
export function announcementPlugin<C extends AppShape>(): Plugin<
  C,
  { slots: "announcement:rewrite" }
> {
  return {
    name: "announcement",
    slots({ lang, page }) {
      if (page) {
        return;
      }

      return [
        {
          name: "announcement:rewrite",
          region: "banner",
          component: Announcement,
          props: { locale: toLocale(lang) },
        },
      ];
    },
  };
}
