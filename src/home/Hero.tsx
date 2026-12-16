import { Interpolate } from "~/components/mdx/discord";
import { contentPath, type Locale, staticPath } from "~/i18n";
import { translator } from "~/i18n/translate";

export function Invite({ locale }: { locale: Locale }) {
  return (
    <a className="btn-chunky" href={staticPath(locale, "/install/")}>
      {translator(locale)("邀請機器龍")} ＋
    </a>
  );
}

export function Hero({ locale }: { locale: Locale }) {
  const t = translator(locale);

  return (
    <>
      <header className="relative isolate overflow-hidden bg-linear-to-b from-day-noon-top to-teal-50">
        <nav className="mx-auto flex w-[90%] max-w-280 items-center gap-3 py-5 text-sm font-bold md:gap-6 md:text-base">
          <a
            className="mr-auto flex items-center gap-2 text-base font-black md:text-xl"
            href={staticPath(locale)}
          >
            <img
              width="42"
              height="42"
              className="size-8 max-[365px]:hidden md:size-10"
              src="/img/logo.svg"
              alt=""
            />
            {t("YEE 式機器龍")}
          </a>
          <a href="#manage">{t("伺服器管理")}</a>
          <a href="#game">{t("鳶妖冒險")}</a>
        </nav>
        <div className="mx-auto w-[90%] max-w-280 pt-8 pb-[clamp(200px,56vw,320px)] text-center md:pt-16 md:pb-36 md:text-left">
          <h1 className="text-[clamp(34px,10.8vw,60px)] leading-[1.16] font-black tracking-[-.055em] md:text-[min(5.6vw,80px)]">
            {t("一隻恐龍")}
            <br />
            {t("搞定整個")}
            <span className="text-scene-forest">{t("伺服器")}</span>
          </h1>
          <p className="mx-auto my-6 max-w-110 text-pretty text-[17px] leading-relaxed md:mx-0 md:max-w-[min(52%,470px)] md:text-xl">
            {t(
              "讓成員在 Discord 自己領身分組、開語音房。想玩一場？輸入 /冒險，找朋友一起出海打鳶妖。",
            )}
          </p>
          <div className="flex flex-wrap justify-center gap-3 md:justify-start">
            <Invite locale={locale} />
            <a
              href={contentPath(locale, "/docs")}
              className="btn-chunky-secondary"
            >
              {t("看使用教學")}
            </a>
          </div>
          <a
            className="mt-6 inline-block text-sm text-day-ink/75 underline"
            href={contentPath(locale, "/blog/thats-why-i-gave-up-on-music")}
          >
            {t("想聽音樂？音樂功能已經停止，看看原因")}
          </a>
        </div>
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[url(/home/scene/hills.svg)] bg-size-[140%_14%] bg-bottom bg-no-repeat md:bg-size-[100%_21%] [&_img]:absolute"
        >
          <img
            alt=""
            src="/home/scene/cloud-wide.svg"
            className="bottom-[21%] left-[7%] w-1/5 md:top-[18%] md:right-[30%] md:left-auto md:w-[14%]"
          />
          <img
            alt=""
            src="/home/scene/balloon.svg"
            className="right-[10%] bottom-[15%] w-[10%] rotate-9 md:top-[15%] md:right-[6%] md:w-[6%]"
          />
          <img
            alt=""
            src="/home/scene/pine.svg"
            className="bottom-[4%] left-[13%] w-[13%] md:right-[36%] md:left-auto md:w-[8%]"
          />
          <img
            alt=""
            fetchPriority="high"
            width="1024"
            height="920"
            src="/brand/yeecord/poses/happy.png"
            className="right-[18%] bottom-0 w-[min(54vw,305px)] md:right-[max(1%,50%-600px)] md:bottom-[2%] md:w-[min(38vw,490px)]"
          />
          <img
            alt=""
            src="/home/scene/flowers.svg"
            className="right-[15%] bottom-[2%] w-[11%] md:right-[9%] md:w-[6%]"
          />
        </div>
      </header>
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 bg-yee-grass px-2 py-6 text-center font-bold md:gap-x-8">
        <strong className="max-md:w-full">
          <Interpolate
            text={t("{count} 個伺服器都在用機器龍")}
            values={{ count: `${(350000).toLocaleString("en-US")}+` }}
          />
        </strong>
        {[
          [t("APEX Taiwan"), "apex-tw"],
          [t("VALORANT Taiwan"), "valorant-tw"],
        ].map(([name, icon]) => (
          <span
            key={icon}
            className="flex items-center gap-1 text-xs md:gap-2 md:text-base"
          >
            <img
              className="size-7 rounded-full md:size-10"
              alt=""
              width="40"
              height="40"
              src={`/home/customers/${icon}.png`}
            />
            {name}
          </span>
        ))}
        <a
          className="underline max-md:w-full"
          href="https://status.yeecord.com/"
        >
          {t("查看服務狀態")} ↗
        </a>
      </div>
    </>
  );
}
