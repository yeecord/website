"use client";

import { useI18n } from "fumadocs-ui/contexts/i18n";
import { useAdSlot } from "~/components/adsense";
import { type Locale, toLocale } from "~/i18n/locales";

const labels: Record<Locale, string> = {
  "zh-tw": "廣告",
  "zh-cn": "广告",
  en: "Advertisement",
};

export function Adsense() {
  const { locale } = useI18n();
  const { failed } = useAdSlot();

  if (failed) {
    return null;
  }

  return (
    <div className="not-prose my-6 has-[ins[data-ad-status=unfilled]]:hidden">
      <p className="mb-2 text-center text-sm text-fd-muted-foreground">
        {labels[toLocale(locale)]}
      </p>
      <div className="min-h-[280px]">
        <ins
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client="ca-pub-1801171681307308"
          data-ad-slot="7480799616"
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </div>
  );
}

export default Adsense;
