import Link from "fumadocs-core/link";
import { contentPath, type Locale, staticPath } from "~/i18n";
import { type Translate, translator } from "~/i18n/translate";
import { CountUp } from "./CountUp";
import { LazyDinoGame } from "./LazyDinoGame";
import {
  Cloud,
  GroundBand,
  Plant,
  Rabbit,
  Scroller,
  Sky,
  Village,
} from "./scene";

const SERVERS = [
  { img: "/home/customers/apex-tw.png", name: "APEX Taiwan" },
  { img: "/home/customers/valorant-tw.png", name: "VALORANT Taiwan" },
  { img: "/home/customers/avery.png", name: "Avery" },
  { img: "/home/customers/zeitfrei.png", name: "ZeitFrei" },
  { img: "/home/customers/daptor.png", name: "有感筆電軍團 - Daptor Army" },
  { img: "/home/customers/empressival.png", name: "Empressival" },
  { img: "/home/customers/daidai.png", name: "老查呆呆の迷因調查局總部" },
];

export function Hero({ locale }: { locale: Locale }) {
  const t = translator(locale);

  return (
    <div data-hero className="group/hero relative z-2 w-full">
      <Sky>
        <div className="relative flex flex-col items-center px-4 pt-16 pb-52 text-center sm:pt-20 sm:pb-72 md:pt-28 short:sm:pt-10 short:sm:pb-56">
          <Scroller factor={0.08}>
            <Cloud
              kind="wide"
              width={200}
              className="top-[5%] left-[6%] [--drift:80px] [animation-duration:48s] max-lg:w-36 max-sm:w-24"
            />
            <Cloud
              kind="small"
              width={110}
              className="top-[36%] left-[18%] opacity-80 [--drift:-56px] [animation-duration:32s] max-lg:hidden"
            />
            <Cloud
              kind="wide"
              width={240}
              className="top-[9%] right-[7%] [--drift:-90px] [animation-duration:56s] max-lg:top-[3%] max-lg:right-[10%] max-lg:w-28 max-sm:top-[3%] max-sm:w-24"
            />
            <Cloud
              kind="small"
              width={90}
              className="top-[40%] right-[24%] opacity-70 [--drift:48px] [animation-duration:26s] max-lg:hidden"
            />
          </Scroller>
          <div
            data-hero-copy
            className="relative flex flex-col items-center gap-6 transition-[opacity,transform] duration-320 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-game/hero:pointer-events-none group-data-game/hero:-translate-y-4 group-data-game/hero:opacity-0 group-data-game/hero:duration-180 motion-reduce:transition-none sm:gap-7"
          >
            <h1 className="text-balance font-bold text-[2.6rem] leading-[1.15] tracking-tight sm:text-6xl xl:text-7xl">
              <Rise text={t("一隻恐龍")} from={0} />
              <br />
              <Rise text={t("搞定整個")} from={4} />
              <span className="text-primary">
                <Rise text={t("伺服器")} from={8} />
              </span>
            </h1>
            <p className="hero-follow max-w-136 text-base text-muted-foreground text-pretty sm:text-lg md:text-xl">
              {t(
                "身分組、動態語音、抽獎幫你管好伺服器，晚上再找群友一起出海打鳶妖",
              )}
            </p>
            <div className="hero-follow flex flex-wrap justify-center gap-3">
              <Link
                href={`${staticPath(locale, "/install")}/`}
                className="btn-chunky"
              >
                {t("安裝機器人")}
              </Link>
              <Link
                href={contentPath(locale, "/docs")}
                className="btn-chunky-secondary"
              >
                {t("看使用教學")}
              </Link>
            </div>
            <Link
              href={contentPath(locale, "/blog/thats-why-i-gave-up-on-music")}
              className="text-muted-foreground text-sm underline underline-offset-4 hover:text-foreground"
            >
              {t("想聽音樂？音樂功能已經停止，看看原因")}
            </Link>
          </div>
          <Village className="h-32 sm:h-44 short:sm:h-36" />
          <LazyDinoGame locale={locale} alt={t("YEE 式機器龍")} />
        </div>
      </Sky>
      <GroundBand>
        <Scroller factor={1}>
          <Forest />
        </Scroller>
        <ServerProof t={t} />
      </GroundBand>
    </div>
  );
}

function Forest() {
  return (
    <div className="absolute inset-x-0 top-0">
      <Plant
        kind="pine"
        height={150}
        className="bottom-full right-[4%] max-sm:h-24 max-sm:w-auto"
      />
      <Plant
        kind="bush"
        height={46}
        className="bottom-full right-[10%] [animation-delay:-1.5s]"
      />
      <Rabbit className="bottom-full right-[13.5%] max-sm:hidden" />
      <Plant
        kind="flowers"
        height={36}
        className="bottom-full right-[16%] [animation-delay:-3s] max-sm:hidden"
      />
      <Plant
        kind="tree"
        height={120}
        className="bottom-full left-[33%] [animation-delay:-2s] max-lg:hidden"
      />
      <Plant
        kind="flowers"
        height={30}
        className="bottom-full left-[8%] [animation-delay:-4s] max-sm:hidden"
      />
      <Plant
        kind="bush"
        height={40}
        className="bottom-full left-[3%] [animation-delay:-2.6s]"
      />
    </div>
  );
}

function ServerProof({ t }: { t: Translate }) {
  return (
    <div
      data-hero-copy
      className="flex flex-col items-center justify-center gap-2 px-4 pt-2 pb-4 transition-opacity duration-320 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-game/hero:pointer-events-none group-data-game/hero:opacity-0 group-data-game/hero:duration-180 motion-reduce:transition-none sm:flex-row sm:gap-5"
    >
      <p className="shrink-0 text-balance text-center font-medium text-sm leading-snug">
        {t("APEX Taiwan、VALORANT Taiwan 等")}
        <CountUp
          value={350000}
          suffix="+"
          className="mx-1 text-scene-forest tabular-nums dark:text-primary"
        />
        {t("個伺服器都在用")}
      </p>
      {/* 參考 Magic UI 的 Marquee：兩份一樣的清單接著捲，各自位移自己的寬度就能無縫循環 */}
      <div className="group flex w-full max-w-xl overflow-hidden [--gap:0.5rem] [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] motion-reduce:[mask-image:none]">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1 ? true : undefined}
            className="flex shrink-0 animate-[server-marquee_36s_linear_infinite] gap-(--gap) pr-(--gap) group-hover:[animation-play-state:paused] motion-reduce:flex-1 motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:nth-2:hidden"
          >
            {SERVERS.map((server) => (
              <li
                key={server.name}
                className="flex items-center gap-2 whitespace-nowrap rounded-full bg-black/10 py-1 pr-3 pl-1 text-xs dark:bg-white/6"
              >
                <img
                  alt=""
                  src={server.img}
                  width="40"
                  height="40"
                  className="size-6 rounded-full bg-[#313338]"
                />
                {server.name}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/** Each character slides up out of a clip, `from` offsetting its stagger after the phrases before it. */
function Rise({ text, from }: { text: string; from: number }) {
  let index = from;

  return text.split(/(\s+)/).map((word, w) =>
    /^\s+$/.test(word) ? (
      word
    ) : (
      <span
        key={w}
        className="-mb-[0.12em] inline-block overflow-clip whitespace-nowrap pb-[0.12em] align-bottom"
      >
        {Array.from(word).map((char, c) => (
          <span
            key={c}
            className="hero-rise inline-block"
            style={{ "--i": index++ }}
          >
            {char}
          </span>
        ))}
      </span>
    ),
  );
}
