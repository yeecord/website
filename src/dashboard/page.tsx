import { Dashboard } from "~/components/dashboard/dashboard";
import type { Locale } from "~/i18n";
import { translator } from "~/i18n/translate";

export function DashboardPage({ locale }: { locale: Locale }) {
  const t = translator(locale);

  return (
    <>
      <h1 className="sr-only">{t("伺服器設定")}</h1>
      <Dashboard locale={locale} />
    </>
  );
}
