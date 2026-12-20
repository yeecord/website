import { HomePage } from "~/home/page";
import { defaultLocale } from "~/i18n";

export default function Home() {
  return <HomePage locale={defaultLocale} />;
}

export function getConfig() {
  return {
    render: "static",
    autoI18n: false,
  } as const;
}
