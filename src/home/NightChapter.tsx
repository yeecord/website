import type { ReactNode } from "react";

type NightChapterProps = {
  id: string;
  time: string;
  title: string;
  sentence: string;
  demo: ReactNode;
};

/* 夜晚的「鳶妖冒險」跳脫白天雙欄管理功能的節奏，獨立成滿版置中的高潮章節 */
export function NightChapter({ id, time, title, sentence, demo }: NightChapterProps) {
  return (
    <section
      id={id}
      className="mx-auto flex min-h-[95svh] w-full max-w-[920px] flex-col items-center justify-center gap-8 px-4 py-24 text-center md:gap-10 md:px-6 md:py-28"
    >
      <header className="flex flex-col items-center gap-3 md:gap-4">
        <p className="font-bold text-5xl text-white/35 tabular-nums tracking-tight sm:text-7xl lg:text-8xl">
          {time}
        </p>
        <h2 className="text-balance font-bold text-3xl text-white tracking-tight sm:text-5xl lg:text-6xl">
          {title}
        </h2>
        <p className="max-w-xl text-pretty text-base text-white/75 sm:text-xl">
          {sentence}
        </p>
      </header>
      <div
        data-night-stage
        className="w-full max-w-[680px] rounded-xl text-left shadow-2xl shadow-black/50 [&>*]:my-0"
      >
        {demo}
      </div>
    </section>
  );
}
