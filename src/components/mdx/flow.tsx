"use client";

import { useMediaQuery } from "fumadocs-core/utils/use-media-query";
import { MousePointer2, Pause, Play } from "lucide-react";
import {
  motion,
  useInView,
  usePageInView,
  useReducedMotion,
} from "motion/react";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  BOT_NAME,
  DiscordButton,
  type DiscordButtonVariant,
  DiscordSurface,
  Interpolate,
} from "~/components/mdx/discord";
import { commandName } from "~/components/mdx/command-name";
import type { Locale } from "~/i18n";
import { localized } from "~/i18n/translate";
import { cn } from "~/utils/cn";

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const CHAT = {
  "zh-tw": {
    today: "今天",
    used: "使用了",
    ephemeral: { note: "只有你看得到這則訊息", dismiss: "關閉訊息" },
    modalWarning: "這份表單會送給 {app}，請不要分享密碼或其他敏感資訊。",
  },
  "zh-cn": {
    today: "今天",
    used: "使用了",
    ephemeral: { note: "只有你能看到这条消息", dismiss: "关闭消息" },
    modalWarning: "这份表单会提交给 {app}，请不要分享密码或其他敏感信息。",
  },
} satisfies Partial<Record<Locale, unknown>>;

export type DemoProps = { locale?: Locale; time?: string };

export function chatCopy(locale: Locale, time = "21:30") {
  const chat = localized(CHAT, locale);

  return {
    ...chat,
    time: `${chat.today} ${time}`,
    command: (user: string, path: string) => ({
      user,
      name: commandName(path, locale),
      used: chat.used,
    }),
    modalWarning: (
      <Interpolate
        text={chat.modalWarning}
        values={{ app: <strong>{BOT_NAME}</strong> }}
      />
    ),
  };
}

/** How long before a step ends the hinted button shows as pressed. */
const PRESS_LEAD = 360;

export const DemoActive = createContext(true);

export function useLoop(steps: number, interval = 3200, playing = true) {
  const active = useContext(DemoActive);
  const pageVisible = usePageInView();
  const running = playing && active && pageVisible;
  const [step, setStep] = useState(0);
  const [pressing, setPressing] = useState(false);

  useEffect(() => {
    setPressing(false);

    if (!running) {
      return;
    }

    const press = setTimeout(
      () => setPressing(true),
      Math.max(interval - PRESS_LEAD, 0),
    );
    const advance = setTimeout(() => {
      setStep((current) => (current + 1) % steps);
    }, interval);

    return () => {
      clearTimeout(press);
      clearTimeout(advance);
    };
  }, [step, steps, interval, running]);

  return [step, setStep, running && pressing] as const;
}

const controls = {
  "zh-tw": { play: "播放示範", pause: "暫停示範" },
  "zh-cn": { play: "播放演示", pause: "暂停演示" },
  en: { play: "Play demo", pause: "Pause demo" },
};

export function useAutoplay() {
  return useMediaQuery("(prefers-reduced-motion: no-preference)") === true;
}

export function useFlow(locale: Locale, labels: string[], interval?: number) {
  const t = localized(controls, locale);
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  const autoplay = useAutoplay();
  const [override, setPlaying] = useState<boolean>();
  const playing = override ?? autoplay;
  const [step, setStep, pressing] = useLoop(
    labels.length,
    interval,
    visible && playing,
  );

  function onPick(index: number) {
    setPlaying(false);
    setStep(index);
  }

  return {
    labels,
    step,
    onPick,
    pressing,
    playback: {
      ref,
      playing,
      label: playing ? t.pause : t.play,
      toggle: () => setPlaying(!playing),
    },
  };
}

type Playback = ReturnType<typeof useFlow>["playback"];

const PressingContext = createContext(false);

/// Whether the flow around this component is about to press its hinted button.
export function usePressing() {
  return useContext(PressingContext);
}

export function StepDots({
  labels,
  step,
  onPick,
  playback,
}: {
  labels: string[];
  step: number;
  onPick: (index: number) => void;
  playback?: Playback;
}) {
  return (
    <div className="mb-3 flex items-start gap-1.5">
      <div className="flex flex-1 flex-wrap items-center gap-1.5">
        {labels.map((title, index) => (
          <button
            key={title}
            type="button"
            onClick={() => onPick(index)}
            aria-current={index === step ? "step" : undefined}
            className={cn(
              "min-h-8 cursor-pointer rounded-full px-2.5 py-1 text-xs transition-colors duration-150",
              index === step
                ? "bg-discord-blurple text-white"
                : "bg-discord-embed text-discord-muted hover:text-discord-text",
            )}
          >
            {index + 1}. {title}
          </button>
        ))}
      </div>
      {playback && (
        <button
          type="button"
          onClick={playback.toggle}
          aria-label={playback.label}
          title={playback.label}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-discord-embed text-discord-muted hover:text-discord-text"
        >
          {playback.playing ? (
            <Pause className="size-4" aria-hidden />
          ) : (
            <Play className="size-4" aria-hidden />
          )}
        </button>
      )}
    </div>
  );
}

/// One screen of a flow, for a step that swaps the whole view rather than adding a message.
export function Scene({ children, id }: { children: ReactNode; id: number }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      key={id}
      initial={{ opacity: 0, y: reduce ? 0 : 8 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { duration: 0.24, ease: EASE_OUT },
      }}
      exit={{ opacity: 0, transition: { duration: 0.12, ease: "easeOut" } }}
    >
      {children}
    </motion.div>
  );
}

/// A message arriving in the chat: a short rise and fade, never a scale.
export function MessageEnter({
  delay = 0,
  className,
  children,
}: {
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: EASE_OUT, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ClickHint({ className }: { className?: string }) {
  const pressing = usePressing();
  const reduce = useReducedMotion();

  return (
    <motion.span
      className={cn("pointer-events-none absolute text-white", className)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, scale: pressing && !reduce ? 0.85 : 1 }}
      transition={{ duration: 0.12, ease: "easeOut" }}
    >
      <MousePointer2 className="size-4 drop-shadow" />
    </motion.span>
  );
}

/// A button with the demo cursor on it, pressed on the flow's beat.
export function HintedButton({
  onClick,
  variant,
  emoji,
  children,
}: {
  onClick?: () => void;
  variant?: DiscordButtonVariant;
  emoji?: string;
  children: ReactNode;
}) {
  const pressing = usePressing();

  return (
    <span className="relative inline-flex">
      <DiscordButton
        variant={variant}
        emoji={emoji}
        pressed={pressing}
        onClick={onClick}
      >
        {children}
      </DiscordButton>
      <ClickHint className="-right-1 -bottom-1" />
    </span>
  );
}

const subscribe = () => () => {};

export function InteractiveDemo({
  label,
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  // The static HTML can appear before React attaches the button handlers.
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <DiscordSurface className="text-sm">
      <fieldset
        aria-label={label}
        aria-busy={!ready || undefined}
        disabled={!ready}
        className="min-w-0 disabled:cursor-wait disabled:[&_button]:pointer-events-none disabled:[&_button]:opacity-60"
      >
        {children}
      </fieldset>
    </DiscordSurface>
  );
}

export function FlowFrame({
  view,
  label,
  labels,
  step,
  onPick,
  pressing = false,
  playback,
  caption,
  children,
  minHeightClass = "min-h-44",
}: {
  view?: string;
  label?: string;
  labels: string[];
  step: number;
  onPick: (index: number) => void;
  playback?: Playback;
  pressing?: boolean;
  caption?: string;
  children: ReactNode;
  minHeightClass?: string;
}) {
  const region = useRef<HTMLDivElement>(null);
  const previous = useRef(view);

  useLayoutEffect(() => {
    const current = region.current;

    if (!current || view === undefined || view === previous.current) {
      return;
    }

    previous.current = view;
    if (document.activeElement === document.body) {
      current.focus({ preventScroll: true });
    }
    const section = current.closest("fieldset");
    if (!section) {
      return;
    }

    const bounds = section.getBoundingClientRect();
    const inset = parseFloat(getComputedStyle(current).scrollMarginTop);
    if (bounds.top < inset || bounds.bottom > window.innerHeight) {
      window.scrollBy({ top: bounds.top - inset, behavior: "instant" });
    }
  }, [view]);

  return (
    <InteractiveDemo label={label}>
      <StepDots
        labels={labels}
        step={step}
        onPick={onPick}
        playback={playback}
      />
      <PressingContext.Provider value={pressing}>
        <div
          ref={playback?.ref ?? region}
          tabIndex={view !== undefined ? -1 : undefined}
          className={cn(
            minHeightClass,
            view !== undefined &&
              "scroll-mt-[calc(var(--fd-docs-row-3,0px)+0.75rem)] outline-none",
          )}
        >
          {children}
        </div>
      </PressingContext.Provider>
      {caption ? (
        <p className="mt-3 text-xs text-discord-muted">{caption}</p>
      ) : null}
    </InteractiveDemo>
  );
}
