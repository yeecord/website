"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import type { Locale } from "~/i18n";
import { translator } from "~/i18n/translate";

const DinoGame = lazy(() =>
  import("./DinoGame").then((module) => ({ default: module.DinoGame })),
);

/**
 * Shows the mascot's rest pose as a picture and loads the game once the page is idle, or at once
 * when the mascot is pressed, so the game stays out of the first load.
 */
export function LazyDinoGame({ locale, alt }: { locale: Locale; alt: string }) {
  const [load, setLoad] = useState<"no" | "idle" | "play">("no");

  useEffect(() => {
    const wake = () => setLoad((now) => (now === "no" ? "idle" : now));

    /* Safari 還沒有 requestIdleCallback */
    if (!("requestIdleCallback" in window)) {
      const id = setTimeout(wake, 2000);

      return () => clearTimeout(id);
    }

    const id = requestIdleCallback(wake, { timeout: 4000 });

    return () => cancelIdleCallback(id);
  }, []);

  const still = (
    <DinoStill locale={locale} alt={alt} onPress={() => setLoad("play")} />
  );

  return load === "no" ? (
    still
  ) : (
    <Suspense fallback={still}>
      <DinoGame locale={locale} alt={alt} autoStart={load === "play"} />
    </Suspense>
  );
}

/* 跟 DinoGame 待機時恐龍的位置和大小一樣，換過去時不會跳動 */
function DinoStill({
  locale,
  alt,
  onPress,
}: {
  locale: Locale;
  alt: string;
  onPress: () => void;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-1">
      <button
        type="button"
        aria-label={translator(locale)("來玩一場")}
        onClick={onPress}
        className="pointer-events-auto absolute bottom-0 left-[5%] block cursor-pointer sm:left-[12%]"
      >
        <img
          src="/home/scene/dino-still.webp"
          alt={alt}
          width={712}
          height={640}
          fetchPriority="high"
          className="h-36 w-auto drop-shadow-lg sm:h-60 lg:h-72 short:sm:h-48 short:lg:h-52"
        />
      </button>
    </div>
  );
}
