import Link from "fumadocs-core/link";
import { type Locale, staticPath } from "~/i18n";
import { translator } from "~/i18n/translate";
import { Cheer } from "./Cheer";

export function Community({ locale }: { locale: Locale }) {
  const t = translator(locale);

  return (
    <section className="relative z-2">
      <div className="mx-auto flex min-h-svh max-w-[920px] flex-col items-center justify-center gap-6 px-4 py-24 text-center md:gap-7">
        <div className="flex flex-col items-center gap-3">
          <h2 className="text-balance font-bold text-3xl text-white tracking-tight sm:text-5xl">
            {t("把機器龍帶回家")}
          </h2>
          <p className="max-w-lg text-balance text-base text-white/75 sm:text-lg">
            {t("安裝免費，設定時遇到問題，到 Discord 社群問")}
          </p>
        </div>

        <div className="flex w-full max-w-xs flex-col justify-center gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:flex-wrap">
          <Cheer>
            <Link
              href={`${staticPath(locale, "/install")}/`}
              className="btn-chunky"
            >
              {t("安裝機器人")}
            </Link>
          </Cheer>
          <Link
            href="https://discord.gg/yeecord"
            target="_blank"
            className="btn-chunky-secondary"
          >
            {t("加入 Discord 社群")}
          </Link>
        </div>
      </div>
    </section>
  );
}
