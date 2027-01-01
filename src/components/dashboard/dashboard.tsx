"use client";

import {
  ArrowLeft,
  ChevronsUpDown,
  CircleAlert,
  LogOut,
  RotateCw,
  ServerOff,
  ShieldOff,
  SunMoon,
  X,
} from "lucide-react";
import {
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { type Locale, staticPath } from "~/i18n";
import { type Translate, translator } from "~/i18n/translate";
import { Lockup } from "~/components/Lockup";
import { Alert, AlertDescription } from "~/components/ui/alert";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "~/components/ui/breadcrumb";
import { Button, buttonVariants } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "~/components/ui/empty";
import { Separator } from "~/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "~/components/ui/sheet";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "~/components/ui/sidebar";
import { Skeleton } from "~/components/ui/skeleton";
import { useIsMobile } from "~/hooks/use-mobile";
import { cn } from "~/utils/cn";
import {
  type ErrorCode,
  type Guild,
  type GuildFeature,
  exchange,
  get,
  isFeature,
  type List,
  logout as endSession,
} from "./api";
import { CopyCommand } from "./copy-command";
import {
  describer,
  type FeaturePage,
  featurePages,
  fill,
  groups,
  type PageState,
  ProblemNote,
  StatusText,
  stateOf,
} from "./features";
import { loginPage } from "./login";
import { PreferencesMenu } from "./preferences";

type Panel =
  | { state: "loading" }
  | { state: "ready"; features: GuildFeature[] }
  | { state: "refused"; code: ErrorCode; requestId?: string | null };

type View =
  | { state: "loading" }
  | { state: "signed-out"; linkExpired?: boolean }
  | { state: "unreachable"; requestId?: string | null }
  | { state: "empty" }
  | {
      state: "signed-in";
      guilds: Guild[];
      guild: Guild | undefined;
      panel: Panel;
      logoutFailed?: boolean;
      linkConflict?: boolean;
    };

function param(name: string) {
  return new URLSearchParams(window.location.search).get(name);
}

/** The address of a page of the current guild, kept as a real link so it opens in a new tab. */
function pageHref(slug: string | null) {
  const url = new URL(window.location.href);

  if (slug) {
    url.searchParams.set("page", slug);
  } else {
    url.searchParams.delete("page");
  }

  return `${url.pathname}${url.search}`;
}

export function Dashboard({ locale }: { locale: Locale }) {
  const t = translator(locale);
  const [view, setView] = useState<View>({ state: "loading" });
  const [slug, setSlug] = useState<string | null>(null);

  // Each load takes a number; a reply that comes back after a newer load or a logout is dropped.
  const latest = useRef(0);
  const loadedGuild = useRef<string | null>(null);
  // The link's token is traded once per page, and every later load reads what that trade said.
  const handoff = useRef<Promise<ErrorCode | null>>(Promise.resolve(null));

  const load = useCallback(async () => {
    const run = ++latest.current;
    const current = () => run === latest.current;

    setSlug(param("page"));

    try {
      const token = new URLSearchParams(window.location.hash.slice(1)).get(
        "token",
      );

      if (token) {
        // The link from Discord works once, so it leaves the address bar and history at once.
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}`,
        );
        handoff.current = exchange(token);
      }

      const refusal = await handoff.current;

      const listed = await get<List<Guild>>("/v1/guilds");

      if (!current()) {
        return;
      }

      if (!listed.ok || !Array.isArray(listed.body.data)) {
        setView(
          !listed.ok && listed.code === "session_missing"
            ? { state: "signed-out", linkExpired: refusal !== null }
            : {
                state: "unreachable",
                requestId: listed.ok ? null : listed.requestId,
              },
        );
        return;
      }

      const guilds = listed.body.data;
      const id = param("guild");
      const guild = id ? guilds.find((guild) => guild.id === id) : guilds[0];

      if (guilds.length === 0) {
        setView({ state: "empty" });
        return;
      }

      loadedGuild.current = guild?.id ?? id;

      if (!guild) {
        setView({
          state: "signed-in",
          guilds,
          guild,
          panel: { state: "refused", code: "resource_missing" },
        });
        return;
      }

      const linkConflict = refusal === "session_conflict";

      setView({
        state: "signed-in",
        guilds,
        guild,
        panel: { state: "loading" },
        linkConflict,
      });

      const read = await get<List<GuildFeature>>(
        `/v1/guilds/${guild.id}/features`,
      );

      if (!current()) {
        return;
      }

      if (!read.ok && read.code === "session_missing") {
        setView({ state: "signed-out" });
        return;
      }

      setView({
        state: "signed-in",
        guilds,
        guild,
        linkConflict,
        panel:
          read.ok && Array.isArray(read.body.data)
            ? { state: "ready", features: read.body.data.filter(isFeature) }
            : read.ok
              ? { state: "refused", code: "internal_error" }
              : {
                  state: "refused",
                  code: read.code,
                  requestId: read.requestId,
                },
      });
    } catch {
      if (current()) {
        setView({ state: "unreachable" });
      }
    }
  }, []);

  useEffect(() => {
    // Moving between pages of one guild reuses its features; another guild loads its own.
    const travel = () => {
      const guild = param("guild");

      if (guild && guild !== loadedGuild.current) {
        load();
      } else {
        setSlug(param("page"));
      }
    };

    load();
    window.addEventListener("popstate", travel);

    return () => window.removeEventListener("popstate", travel);
  }, [load]);

  useEffect(() => {
    if (view.state === "signed-out") {
      window.location.replace(
        loginPage(
          locale,
          `${window.location.pathname}${window.location.search}`,
          view.linkExpired === true,
        ),
      );
    }
  }, [view, locale]);

  const open = (guild: Guild) => {
    const url = new URL(window.location.href);

    url.searchParams.set("guild", guild.id);
    window.history.pushState(null, "", url);
    load();
  };

  const visit = (target: string | null) => {
    window.history.pushState(null, "", pageHref(target));
    setSlug(target);
  };

  const go = (target: string | null) => (event: MouseEvent<HTMLElement>) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.button === 1
    ) {
      return;
    }

    event.preventDefault();
    visit(target);
  };

  const logout = async () => {
    const ended = await endSession().catch(() => undefined);

    if (!ended?.ok) {
      setView((view) =>
        view.state === "signed-in" ? { ...view, logoutFailed: true } : view,
      );
      return;
    }

    latest.current++;
    setView({ state: "signed-out" });
  };

  const home = staticPath(locale, "/");

  switch (view.state) {
    case "loading":
    case "signed-out":
      return <Shell t={t} locale={locale} home={home} title={null} loading />;
    case "unreachable":
      return (
        <Shell t={t} locale={locale} home={home} title={null}>
          <Unreachable t={t} retry={load} requestId={view.requestId} />
        </Shell>
      );
    case "empty":
      return (
        <Shell t={t} locale={locale} home={home} title={null}>
          <Notice
            icon={<ServerOff />}
            title={t("沒有可以管理的伺服器")}
            body={t("這裡只列出你能管理、而且機器龍也在的伺服器。")}
          >
            <a
              href={staticPath(locale, "/install")}
              className={buttonVariants()}
            >
              {t("安裝機器人")}
            </a>
          </Notice>
        </Shell>
      );
    case "signed-in": {
      const features = view.panel.state === "ready" ? view.panel.features : [];
      const states = featurePages.map((page) => stateOf(page, features));
      const page = featurePages.find((page) => page.slug === slug);
      const pageState = page && stateOf(page, features);

      return (
        <Shell
          t={t}
          locale={locale}
          home={home}
          onLogout={logout}
          logoutFailed={view.logoutFailed}
          switcher={
            <GuildSwitcher
              t={t}
              guilds={view.guilds}
              current={view.guild}
              onOpen={open}
            />
          }
          nav={
            view.panel.state === "ready" ? (
              <PageNav t={t} states={states} current={page} go={go} />
            ) : undefined
          }
          loading={view.panel.state === "loading"}
          title={
            view.panel.state === "ready" ? (
              <PageTitle t={t} page={page} go={go} />
            ) : null
          }
          panel={
            view.panel.state === "ready" && pageState
              ? {
                  title: t(pageState.page.label),
                  body: (
                    <FeaturePanel
                      key={`${view.guild?.id}/${pageState.page.slug}`}
                      t={t}
                      locale={locale}
                      state={pageState}
                    />
                  ),
                  close: () => visit(null),
                }
              : undefined
          }
        >
          {view.linkConflict && (
            <Alert>
              <CircleAlert className="text-destructive" />
              <AlertDescription>
                {t(
                  "這個連結屬於另一個 Discord 帳號，所以沒有打開。要用它的話，先登出再按一次連結。",
                )}
              </AlertDescription>
            </Alert>
          )}
          {view.panel.state === "refused" &&
            !isGuildRefusal(view.panel.code) && (
              <Unreachable
                t={t}
                retry={load}
                requestId={view.panel.requestId}
              />
            )}
          {view.panel.state === "refused" &&
            isGuildRefusal(view.panel.code) && (
              <Notice
                icon={<ShieldOff />}
                title={
                  view.panel.code === "missing_manage_guild"
                    ? t("你已經不能管理這個伺服器")
                    : t("清單裡沒有這個伺服器")
                }
                body={t(
                  "清單只列出你能管理、而且機器龍也在的伺服器。重新登入會更新清單。",
                )}
              />
            )}
          {view.panel.state === "ready" && view.guild && (
            <Overview
              key={view.guild.id}
              t={t}
              locale={locale}
              guild={view.guild}
              states={states}
              current={page}
              go={go}
            />
          )}
        </Shell>
      );
    }
  }
}

type Go = (target: string | null) => (event: MouseEvent<HTMLElement>) => void;

type Docked = { title: ReactNode; body: ReactNode; close: () => void };

/** The dashboard's frame: shadcn's sidebar beside the page, a drawer on narrow screens, and a panel docked on the right. */
function Shell({
  t,
  locale,
  home,
  title,
  switcher,
  nav,
  loading,
  onLogout,
  logoutFailed,
  panel,
  children,
}: {
  t: Translate;
  locale: Locale;
  home: string;
  title: ReactNode;
  switcher?: ReactNode;
  nav?: ReactNode;
  loading?: boolean;
  onLogout?: () => void;
  logoutFailed?: boolean;
  panel?: Docked;
  children?: ReactNode;
}) {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <a
            href={home}
            className="flex items-center gap-2.5 rounded-md px-2 py-1.5"
          >
            <Lockup />
          </a>
          {switcher ?? <SidebarMenuSkeleton showIcon />}
        </SidebarHeader>
        <SidebarContent>
          {nav ??
            (loading && (
              <SidebarGroup>
                <SidebarMenu>
                  {[0, 1, 2, 3, 4, 5].map((key) => (
                    <SidebarMenuItem key={key}>
                      <SidebarMenuSkeleton showIcon />
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>
            ))}
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <PreferencesMenu
                locale={locale}
                side="top"
                trigger={
                  <SidebarMenuButton>
                    <SunMoon />
                    <span>{t("顯示與語言")}</span>
                  </SidebarMenuButton>
                }
              />
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton render={<a href={home} />}>
                <ArrowLeft />
                <span>{t("回到官網")}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            {onLogout && (
              <SidebarMenuItem>
                <SidebarMenuButton onClick={onLogout}>
                  <LogOut />
                  <span>{t("登出")}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )}
          </SidebarMenu>
          {logoutFailed && (
            <p role="alert" className="px-2 text-destructive text-sm">
              {t("登出沒有成功，再試一次。")}
            </p>
          )}
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="flex-row">
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-12 shrink-0 items-center gap-2 px-4 lg:px-6">
            <SidebarTrigger
              className="-ml-1 md:hidden"
              aria-label={t("所有功能")}
            />
            <Separator orientation="vertical" className="mr-1 h-4 md:hidden" />
            {title}
          </header>
          <section
            aria-live="polite"
            className="flex flex-1 flex-col px-4 pt-2 pb-16 lg:px-6"
          >
            <div className="motion-stagger mx-auto flex w-full max-w-3xl flex-col gap-6">
              {loading ? <PanelSkeleton /> : children}
            </div>
          </section>
        </div>
        {panel && <SidePanel t={t} panel={panel} />}
      </SidebarInset>
    </SidebarProvider>
  );
}

function PageTitle({
  t,
  page,
  go,
}: {
  t: Translate;
  page: FeaturePage | undefined;
  go: Go;
}) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <h2 className="sr-only">{t(page?.label ?? "總覽")}</h2>
      <Breadcrumb>
        <BreadcrumbList>
          {page ? (
            <>
              <BreadcrumbItem className="max-sm:hidden">
                <BreadcrumbLink
                  render={<a href={pageHref(null)} onClick={go(null)} />}
                >
                  {t("總覽")}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="max-sm:hidden" />
              <BreadcrumbItem>
                <BreadcrumbPage className="font-semibold">
                  {t(page.label)}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </>
          ) : (
            <BreadcrumbItem>
              <BreadcrumbPage className="font-semibold">
                {t("總覽")}
              </BreadcrumbPage>
            </BreadcrumbItem>
          )}
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
}

function GuildSwitcher({
  t,
  guilds,
  current,
  onOpen,
}: {
  t: Translate;
  guilds: Guild[];
  current: Guild | undefined;
  onOpen: (guild: Guild) => void;
}) {
  const { isMobile } = useSidebar();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                aria-label={t("切換伺服器")}
                className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
              />
            }
          >
            {current && <GuildIcon guild={current} />}
            <span className="min-w-0 flex-1 truncate font-semibold">
              {current?.name ?? t("所有伺服器")}
            </span>
            <ChevronsUpDown className="ml-auto" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="min-w-56"
            side={isMobile ? "bottom" : "right"}
            align="start"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t("所有伺服器")}</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={current?.id}
                onValueChange={(id) => {
                  const guild = guilds.find((guild) => guild.id === id);

                  if (guild) {
                    onOpen(guild);
                  }
                }}
              >
                {guilds.map((guild) => (
                  <DropdownMenuRadioItem
                    key={guild.id}
                    value={guild.id}
                    closeOnClick
                  >
                    <GuildIcon guild={guild} />
                    <span className="truncate">{guild.name}</span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

function GuildIcon({ guild }: { guild: Guild }) {
  if (!guild.icon) {
    return (
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary font-semibold text-sidebar-primary-foreground text-sm"
      >
        {guild.name.slice(0, 1)}
      </span>
    );
  }

  return (
    <img
      src={`https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.webp?size=64`}
      alt=""
      className="size-8 shrink-0 rounded-lg"
    />
  );
}

function PageNav({
  t,
  states,
  current,
  go,
}: {
  t: Translate;
  states: PageState[];
  current: FeaturePage | undefined;
  go: Go;
}) {
  const failing = states.filter((state) => state.status === "failing").length;
  const { setOpenMobile } = useSidebar();
  const visit = (target: string | null) => (event: MouseEvent<HTMLElement>) => {
    go(target)(event);
    setOpenMobile(false);
  };

  return (
    <nav aria-label={t("所有功能")}>
      <SidebarGroup>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={!current}
              render={<a href={pageHref(null)} onClick={visit(null)} />}
            >
              <span>{t("總覽")}</span>
            </SidebarMenuButton>
            {failing > 0 && (
              <SidebarMenuBadge className="text-destructive">
                {failing}
              </SidebarMenuBadge>
            )}
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
      {groups.map((group) => (
        <SidebarGroup key={group.label}>
          <SidebarGroupLabel>{t(group.label)}</SidebarGroupLabel>
          <SidebarMenu>
            {group.pages.map((page) => {
              const failing =
                states.find((state) => state.page === page)?.status ===
                "failing";

              return (
                <SidebarMenuItem key={page.slug}>
                  <SidebarMenuButton
                    isActive={page === current}
                    className={cn(
                      failing && "text-destructive hover:text-destructive",
                    )}
                    render={
                      <a
                        href={pageHref(page.slug)}
                        onClick={visit(page.slug)}
                      />
                    }
                  >
                    <span>{t(page.label)}</span>
                    {failing && <span className="sr-only">{t("要處理")}</span>}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      ))}
    </nav>
  );
}

function Overview({
  t,
  locale,
  guild,
  states,
  current,
  go,
}: {
  t: Translate;
  locale: Locale;
  guild: Guild;
  states: PageState[];
  current: FeaturePage | undefined;
  go: Go;
}) {
  const describe = describer(t, locale);
  const failing = states.filter((state) => state.status === "failing");
  const enabled = states.filter(
    (state) => state.status !== "not_configured",
  ).length;

  return (
    <>
      <div className="flex flex-col gap-0.5">
        <h1 className="font-semibold text-2xl tracking-tight">{guild.name}</h1>
        <p className="text-muted-foreground text-sm">
          {enabled > 0
            ? fill(t("已啟用 {count} 項功能"), { count: enabled })
            : t("還沒啟用任何功能")}
        </p>
      </div>
      {failing.map((state) => (
        <a
          key={state.page.slug}
          href={pageHref(state.page.slug)}
          onClick={go(state.page.slug)}
          className="rounded-xl transition-opacity hover:opacity-90"
        >
          <Problem t={t} describe={describe} state={state} />
        </a>
      ))}
      {groups.map((group) => (
        <section
          key={group.label}
          aria-label={t(group.label)}
          className="flex flex-col gap-2"
        >
          <h2 className="font-semibold text-sm">{t(group.label)}</h2>
          <div className="flex flex-col rounded-xl border bg-card p-1">
            {group.pages.map((page) => {
              const state = states.find((state) => state.page === page);
              const status = state?.status ?? "not_configured";
              const value =
                state?.feature && status !== "not_configured"
                  ? describe.value(state.feature)
                  : undefined;

              return (
                <a
                  key={page.slug}
                  href={pageHref(page.slug)}
                  onClick={go(page.slug)}
                  aria-current={page === current ? "page" : undefined}
                  className="grid h-9 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-2.5 text-sm transition-colors hover:bg-accent aria-[current=page]:bg-accent sm:grid-cols-[9rem_minmax(0,1fr)_5.5rem]"
                >
                  <span className="truncate font-medium">{t(page.label)}</span>
                  <span
                    className={cn(
                      "truncate max-sm:hidden",
                      value
                        ? "text-muted-foreground"
                        : "text-muted-foreground/70",
                    )}
                  >
                    {value ?? t(page.blurb)}
                  </span>
                  <StatusText
                    t={t}
                    status={status}
                    className="justify-self-end"
                  />
                </a>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}

function Problem({
  t,
  describe,
  state,
}: {
  t: Translate;
  describe: ReturnType<typeof describer>;
  state: PageState;
}) {
  const told = state.feature?.last_failure
    ? describe.failure(state.feature, state.feature.last_failure)
    : { title: t(state.page.label) };

  return <ProblemNote title={told.title} detail={told.detail} />;
}

/** One feature's settings, or how to set it up, shown in the side panel. */
function FeaturePanel({
  t,
  locale,
  state,
}: {
  t: Translate;
  locale: Locale;
  state: PageState;
}) {
  const describe = describer(t, locale);
  const { feature, status, command, page } = state;
  const settings =
    feature && status !== "not_configured" ? describe.settings(feature) : [];

  if (status === "not_configured") {
    return (
      <div className="flex flex-col gap-3 text-sm leading-relaxed">
        <p>{t(page.blurb)}</p>
        <p className="text-muted-foreground">
          {fill(t("在 Discord 用 {command} 開始設定"), {
            command: <CopyCommand t={t} locale={locale} name={command} />,
          })}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 text-sm">
      {status === "failing" && (
        <Problem t={t} describe={describe} state={state} />
      )}
      {feature && (
        <div className="rounded-xl border bg-card p-4">
          {settings.length > 0 ? (
            <dl className="grid grid-cols-[5rem_minmax(0,1fr)] gap-x-4 gap-y-3">
              {settings.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-muted-foreground">{t(label)}</dt>
                  <dd className="leading-relaxed">{value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="leading-relaxed">{describe.summary(feature)}</p>
          )}
        </div>
      )}
      <p className="text-muted-foreground leading-relaxed">
        {fill(t("在 Discord 用 {command} 修改設定"), {
          command: <CopyCommand t={t} locale={locale} name={command} />,
        })}
      </p>
    </div>
  );
}

/** The panel docked beside the page on wide screens, and a sheet from the right on narrow ones. */
function SidePanel({ t, panel }: { t: Translate; panel: Docked }) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <Sheet open onOpenChange={(open) => !open && panel.close()}>
        <SheetContent className="gap-0">
          <SheetHeader>
            <SheetTitle>{panel.title}</SheetTitle>
          </SheetHeader>
          <div className="overflow-y-auto px-4 pb-6">{panel.body}</div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <aside
      aria-label={typeof panel.title === "string" ? panel.title : undefined}
      className="fade-in-0 slide-in-from-right-2 sticky top-0 flex h-svh w-[22rem] shrink-0 animate-in flex-col border-l bg-background duration-200 ease-(--ease-out) motion-reduce:animate-none"
    >
      <header className="flex h-12 shrink-0 items-center gap-2 pr-2 pl-5">
        <h2 className="min-w-0 flex-1 truncate font-semibold">{panel.title}</h2>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t("關閉")}
          onClick={panel.close}
        >
          <X />
        </Button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-1 pb-6">
        {panel.body}
      </div>
    </aside>
  );
}

function PanelSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-busy>
      <Skeleton className="mb-2 h-8 w-40" />
      <Skeleton className="h-20 rounded-xl" />
      <Skeleton className="h-28 rounded-xl" />
      <Skeleton className="h-20 rounded-xl" />
    </div>
  );
}

/** Whether the API refused this guild, rather than failing to answer. */
function isGuildRefusal(code: ErrorCode) {
  return code === "resource_missing" || code === "missing_manage_guild";
}

/** The bot did not answer: a retry, and the request's id for a report. */
function Unreachable({
  t,
  retry,
  requestId,
}: {
  t: Translate;
  retry: () => void;
  requestId?: string | null;
}) {
  return (
    <Notice
      icon={<ServerOff />}
      title={t("暫時連不上機器龍")}
      body={t("稍後再重新整理一次。")}
    >
      <Button variant="outline" onClick={retry}>
        <RotateCw />
        {t("再試一次")}
      </Button>
      {requestId && (
        <p className="text-muted-foreground text-xs">
          {t("回報問題時附上")}{" "}
          <code className="select-all font-mono">{requestId}</code>
        </p>
      )}
    </Notice>
  );
}

function Notice({
  icon,
  title,
  body,
  children,
}: {
  icon: ReactNode;
  title: ReactNode;
  body: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Empty className="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{body}</EmptyDescription>
      </EmptyHeader>
      {children && <EmptyContent>{children}</EmptyContent>}
    </Empty>
  );
}
