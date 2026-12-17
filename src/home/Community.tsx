import clsx from "clsx";
import Link from "fumadocs-core/link";
import { type Locale, staticPath } from "~/i18n";
import { translator } from "~/i18n/translate";
import { Cheer } from "./Cheer";

function NightCottage({ className }: { className: string }) {
  return (
    <div aria-hidden className={clsx("relative", className)}>
      <img
        src="/home/scene/cottage.svg"
        alt=""
        draggable={false}
        loading="lazy"
        className="w-full select-none brightness-[.42] saturate-[.8]"
      />
      {/* 對齊 cottage.svg 圓窗位置（viewBox 104 186 814 621 內圓心約 400, 476），入夜捲到結尾時亮起實色暖黃 */}
      <span
        data-village-light
        className="absolute top-[46.7%] left-[36.4%] size-[15%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-yee-crown"
      />
    </div>
  );
}

export function Community({ locale }: { locale: Locale }) {
  const t = translator(locale);

  return (
    <section className="relative z-2">
      <div className="mx-auto flex min-h-svh max-w-[920px] flex-col items-center gap-6 px-4 pt-24 text-center md:gap-7">
        <div className="mt-auto flex flex-col items-center gap-3">
          <h2 className="text-balance font-bold text-3xl text-white tracking-tight sm:text-5xl">
            {t("把機器龍帶回家")}
          </h2>
          <p className="max-w-lg text-balance text-base text-white/75 sm:text-lg">
            {t("安裝免費，設定時遇到問題，到 Discord 社群問")}
          </p>
        </div>

        <div className="flex w-full max-w-xs flex-col justify-center gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:flex-wrap">
          <Cheer>
            <Link href={`${staticPath(locale, "/install")}/`} className="btn-chunky">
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

        {/* 結束一天的小村莊剪影：房子亮起暖黃窗燈，機器龍趴在草地上準備睡覺 */}
        <div
          aria-hidden
          className="relative mt-auto mb-9 flex w-full max-w-[720px] items-end justify-center gap-6 pt-6 sm:gap-10"
        >
          <div className="flex items-end gap-2 max-sm:hidden">
            <img
              src="/home/scene/pine.svg"
              alt=""
              loading="lazy"
              draggable={false}
              className="h-20 w-auto select-none brightness-[.4] saturate-[.75] sm:h-28"
            />
            <NightCottage className="w-20 sm:w-28" />
          </div>

          <div className="relative shrink-0">
            <span className="-top-1 right-2 absolute animate-pulse font-bold text-base text-white/70 motion-reduce:animate-none">
              z
            </span>
            <span className="-top-6 -right-2 absolute animate-pulse font-bold text-sm text-white/45 [animation-delay:.5s] motion-reduce:animate-none">
              z
            </span>
            <img
              src="/brand/yeecord/poses/duck.png"
              alt=""
              width={1024}
              height={920}
              loading="lazy"
              draggable={false}
              className="w-32 select-none sm:w-44"
            />
          </div>

          <div className="flex items-end gap-2">
            <NightCottage className="w-16 sm:w-24" />
            <img
              src="/home/scene/windmill.svg"
              alt=""
              loading="lazy"
              draggable={false}
              className="h-20 w-auto select-none brightness-[.4] saturate-[.75] max-sm:hidden sm:h-28"
            />
            <img
              src="/home/scene/bush.svg"
              alt=""
              loading="lazy"
              draggable={false}
              className="h-7 w-auto select-none brightness-[.4] saturate-[.75]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
