"use client";

import {
  Check,
  ChevronDown,
  Server,
  User,
  type LucideIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import type { Locale } from "~/i18n";
import { type Phrase, translator } from "~/i18n/translate";
import { cn } from "~/utils/cn";

const CLIENT_ID = "584213384409382953";

type Mode = "guild" | "user";

const modes: { value: Mode; icon: LucideIcon; label: Phrase }[] = [
  { value: "guild", icon: Server, label: "裝進伺服器" },
  { value: "user", icon: User, label: "裝到我的帳號" },
];

// https://docs.discord.com/developers/topics/permissions#permissions-bitwise-permission-flags
const permissionBits = {
  檢視頻道: 1n << 10n,
  傳送訊息: 1n << 11n,
  閱讀歷史訊息: 1n << 16n,
  附加檔案: 1n << 15n,
  管理頻道: 1n << 4n,
  連接: 1n << 20n,
  移動成員: 1n << 24n,
  管理身分組: 1n << 28n,
  管理訊息: 1n << 13n,
  建立私人討論串: 1n << 36n,
  在討論串中傳送訊息: 1n << 38n,
  管理討論串: 1n << 34n,
  封鎖成員: 1n << 2n,
  禁言成員: 1n << 40n,
} satisfies Partial<Record<Phrase, bigint>>;

type Permission = keyof typeof permissionBits;

const requiredPermissions: Permission[] = [
  "檢視頻道",
  "傳送訊息",
  "閱讀歷史訊息",
  "附加檔案",
];

const features: {
  id: string;
  title: Phrase;
  description: Phrase;
  permissions: Permission[];
}[] = [
  {
    id: "voice",
    title: "動態語音頻道",
    description: "有人進大廳就開一間語音房，沒人時自動關閉",
    permissions: ["管理頻道", "連接", "移動成員"],
  },
  {
    id: "roles",
    title: "身分組",
    description: "自動發給新成員，或讓大家自己選",
    permissions: ["管理身分組"],
  },
  {
    id: "messages",
    title: "訊息管理",
    description: "一次最多刪 1,000 則，可指定成員",
    permissions: ["管理訊息"],
  },
  {
    id: "ticket",
    title: "表單",
    description: "讓管理員在私人討論串裡回覆每份表單",
    permissions: ["建立私人討論串", "在討論串中傳送訊息", "管理討論串"],
  },
  {
    id: "defense",
    title: "機器人防禦",
    description: "設陷阱頻道擋廣告，或過濾詐騙圖片",
    permissions: ["封鎖成員", "禁言成員", "管理訊息"],
  },
];

function installUrl(mode: Mode, permissions: Set<Permission>) {
  if (mode === "user") {
    return `https://discord.com/oauth2/authorize?client_id=${CLIENT_ID}&integration_type=1&scope=applications.commands`;
  }

  let bits = 0n;

  for (const permission of permissions) {
    bits |= permissionBits[permission];
  }

  return `https://discord.com/oauth2/authorize?client_id=${CLIENT_ID}&scope=bot+applications.commands&permissions=${bits}`;
}

function allFeatures() {
  return new Set(features.map((feature) => feature.id));
}

function Chip({
  muted,
  className,
  children,
}: {
  muted?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "rounded-md bg-fd-muted px-2 py-0.5 text-fd-muted-foreground text-xs transition-colors",
        muted && "opacity-50",
        className,
      )}
    >
      {children}
    </span>
  );
}

function PermissionList({
  permissions,
  requested,
  locale,
}: {
  permissions: Permission[];
  requested?: Set<Permission>;
  locale: Locale;
}) {
  const t = translator(locale);

  return (
    <span className="flex flex-wrap gap-1.5">
      {permissions.map((permission) => (
        <Chip key={permission} muted={requested && !requested.has(permission)}>
          {t(permission)}
        </Chip>
      ))}
    </span>
  );
}

function Checkbox({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors",
        checked
          ? "border-primary bg-primary text-primary-foreground"
          : "border-fd-border bg-fd-background",
      )}
    >
      {checked && <Check className="size-3.5" strokeWidth={3} />}
    </span>
  );
}

export function InstallPicker({ locale }: { locale: Locale }) {
  const t = translator(locale);
  const [mode, setMode] = useState<Mode>("guild");
  const [selected, setSelected] = useState(allFeatures);
  const requested = new Set(requiredPermissions);

  for (const feature of features) {
    if (selected.has(feature.id)) {
      for (const permission of feature.permissions) {
        requested.add(permission);
      }
    }
  }

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div
        role="radiogroup"
        aria-label={t("安裝 YEE 式機器龍")}
        className="mx-auto grid w-fit max-w-full grid-cols-2 rounded-xl border bg-fd-muted/50 p-1 font-medium text-sm"
      >
        {modes.map(({ value, icon: Icon, label }) => (
          <label key={value} className="relative">
            <input
              type="radio"
              name="installation"
              value={value}
              className="peer absolute inset-0 size-full cursor-pointer opacity-0"
              checked={mode === value}
              onChange={() => setMode(value)}
            />
            <span className="flex h-full items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-center text-fd-muted-foreground peer-checked:bg-fd-background peer-checked:text-fd-foreground peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-hover:text-fd-foreground sm:px-5">
              <Icon className="size-4 shrink-0" aria-hidden />
              {t(label)}
            </span>
          </label>
        ))}
      </div>

      {mode === "guild" ? (
        <>
          <div className="flex items-start justify-between gap-2">
            <details className="group min-w-0 flex-1">
              <summary className="flex min-h-10 w-fit cursor-pointer list-none items-center gap-2 rounded-lg py-2 font-medium text-sm hover:text-primary [&::-webkit-details-marker]:hidden">
                <ChevronDown
                  aria-hidden
                  className="size-4 shrink-0 group-open:rotate-180"
                />
                <span aria-live="polite" aria-atomic="true">
                  {t("權限清單")}{" "}
                  <span className="inline-block min-w-6 rounded-md bg-fd-muted px-1 text-center text-fd-muted-foreground tabular-nums">
                    {requested.size}
                  </span>
                </span>
              </summary>
              <div className="flex flex-col gap-3 pt-2 text-sm">
                <div>
                  <h2 className="mb-1.5 font-medium">{t("必要權限")}</h2>
                  <PermissionList
                    locale={locale}
                    permissions={requiredPermissions}
                  />
                </div>
                {selected.size > 0 && (
                  <div>
                    <h2 className="mb-1.5 font-medium">
                      {t("所選功能需要的權限")}
                    </h2>
                    <PermissionList
                      locale={locale}
                      permissions={Array.from(requested).filter(
                        (permission) =>
                          !requiredPermissions.includes(permission),
                      )}
                    />
                  </div>
                )}
              </div>
            </details>
            <button
              type="button"
              onClick={() =>
                setSelected(selected.size ? new Set() : allFeatures())
              }
              className="min-h-10 rounded-lg border bg-fd-card px-3 py-2 font-medium text-sm hover:bg-fd-muted"
            >
              {selected.size ? t("只選必要權限") : t("全選")}
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {features.map((feature) => {
              const checked = selected.has(feature.id);

              return (
                <button
                  key={feature.id}
                  type="button"
                  onClick={() => toggle(feature.id)}
                  aria-pressed={checked}
                  className={cn(
                    // button 的 UA 樣式會把內容垂直置中，同一列的卡片被拉高就對不齊
                    "flex scroll-mb-32 flex-col rounded-2xl border p-5 text-left transition-colors",
                    checked
                      ? "border-primary/50 bg-fd-card"
                      : "bg-fd-card/50 hover:bg-fd-card",
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h2
                      className={cn(
                        "font-semibold transition-colors",
                        !checked && "text-fd-muted-foreground",
                      )}
                    >
                      {t(feature.title)}
                    </h2>
                    <Checkbox checked={checked} />
                  </div>
                  <p className="mt-1 text-balance text-fd-muted-foreground text-sm">
                    {t(feature.description)}
                  </p>
                  <div className="mt-3">
                    <PermissionList
                      locale={locale}
                      requested={requested}
                      permissions={feature.permissions}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="rounded-2xl border bg-fd-card p-5">
          <h2 className="font-semibold">{t("在私訊裡辦投票")}</h2>
          <p className="mt-2 text-pretty text-fd-muted-foreground text-sm">
            {t(
              "跟朋友喬不定晚餐吃什麼？直接在群組私訊裡投票，不用請伺服器管理員幫忙",
            )}
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {["/poll create", "/help"].map((command) => (
              <Chip key={command} className="font-mono">
                {command}
              </Chip>
            ))}
          </div>
        </div>
      )}

      <div className="-mx-4 pointer-events-none sticky bottom-0 z-10">
        <div className="flex justify-center bg-gradient-to-t from-60% from-fd-background to-transparent px-4 pt-10 pb-[max(--spacing(5),env(safe-area-inset-bottom))]">
          <a
            href={installUrl(mode, requested)}
            target="_blank"
            rel="noreferrer"
            className="btn-chunky pointer-events-auto w-full max-w-sm sm:w-auto sm:px-10"
          >
            {mode === "guild" ? t("帶我回家") : t("安裝到我的帳號")}
          </a>
        </div>
      </div>
    </div>
  );
}
