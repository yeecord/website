import { HomeLayout } from "fumadocs-ui/layouts/home";
import Footer from "~/components/Footer";
import { footer } from "~/config";
import { contentPath, type Locale } from "~/i18n";
import { type Phrase, translator } from "~/i18n/translate";
import { baseOptions } from "~/layout-config";
import { Hero, Invite } from "./Hero";
import { Management } from "./Management";

const turns: {
  image: string;
  alt: Phrase;
  title: Phrase;
  description: Phrase;
}[] = [
  {
    image: "opening",
    alt: "第一回合，鳶妖還有兩層羽甲，準備俯衝小龍，造成 55 點傷害。",
    title: "鳶妖瞄準了小龍",
    description:
      "小龍和阿海都選破甲，就能中斷這次俯衝。兩個人都不會受傷，還能拆掉一層羽甲。",
  },
  {
    image: "interrupt",
    alt: "第二回合，兩人各有 90 點血。鳶妖暈眩，羽甲剩一層。",
    title: "趁鳶妖暈眩，一起反攻",
    description:
      "這回合鳶妖不會出手。兩人都選「趁暈猛攻」，就能打掉牠 30 點血。下次遇到拍浪，記得幫隊友擋一下。",
  },
];

function SectionHeading({
  title,
  href,
  label,
}: {
  title: string;
  href: string;
  label: string;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-center justify-between gap-x-5">
      <h2>{title}</h2>
      <a
        href={href}
        className="inline-flex min-h-11 items-center font-bold underline"
      >
        {label} →
      </a>
    </div>
  );
}

export function HomePage({ locale }: { locale: Locale }) {
  const t = translator(locale);

  return (
    <HomeLayout {...baseOptions(locale)}>
      <main className="home overflow-x-clip bg-amber-50 text-day-ink leading-relaxed underline-offset-4 [&_h2]:text-[clamp(30px,3.3vw,48px)] [&_h2]:leading-tight [&_h2]:font-black [&_h2]:tracking-tight [&_a:hover]:underline [&_a:focus-visible]:outline-4 [&_a:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-violet-500">
        <Hero locale={locale} />
        <section className="mx-auto w-[90%] max-w-280 py-14 md:py-20">
          <SectionHeading
            title={t("管理 Discord 伺服器")}
            href={contentPath(locale, "/docs/commands")}
            label={t("查看全部指令")}
          />
          <Management locale={locale} />
        </section>
        <section className="bg-linear-to-b from-yee-navy to-yee-sky text-white">
          <div className="mx-auto w-[90%] max-w-280 pt-14 pb-6 md:pt-20">
            <SectionHeading
              title={locale === "en" ? t("鳶妖冒險玩法") : t("鳶妖冒險")}
              href={contentPath(locale, "/docs/commands/adventure")}
              label={t("看完整玩法")}
            />
            <p className="text-lg">
              {t(
                "在 Discord 頻道輸入 /冒險。一個人出海，能迎擊鳶妖的俯衝。找朋友一起上船，就能合力拆掉牠的羽甲。",
              )}
            </p>
            <div className="my-8 grid gap-8 md:grid-cols-2">
              {turns.map(({ image, alt, title, description }) => (
                <article key={image}>
                  <img
                    loading="lazy"
                    width="1040"
                    height="585"
                    className="mb-5 w-full rounded-2xl border-2 border-white/45"
                    src={`/img/rpg/battle-${image}.webp`}
                    alt={t(alt)}
                  />
                  <h3 className="mb-3 text-2xl font-bold text-amber-200">
                    {t(title)}
                  </h3>
                  <p>{t(description)}</p>
                </article>
              ))}
            </div>
            <p className="text-blue-100">
              {t("鳶妖冒險還在測試，打贏暫時沒有獎勵。")}
            </p>
          </div>
        </section>
        <section className="relative bg-yee-sky px-5 py-14 text-center text-white md:py-20">
          <img
            alt=""
            loading="lazy"
            width="72"
            height="76"
            className="mx-auto mb-4 lg:absolute lg:top-16 lg:left-[10%]"
            src="/home/scene/moon.svg"
          />
          <h2>{t("把機器龍加到你的伺服器")}</h2>
          <div className="mt-8">
            <Invite locale={locale} />
          </div>
        </section>
      </main>
      <Footer categories={footer(locale)} brand={t("YEE 式機器龍")} />
    </HomeLayout>
  );
}
