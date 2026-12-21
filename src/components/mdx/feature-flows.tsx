"use client";

import { AnimatePresence, motion } from "motion/react";
import { Lock, Volume2, X } from "lucide-react";
import { useRef, useState } from "react";
import {
  AppEmoji,
  DiscordButton,
  DiscordContainer,
  DiscordMessage,
  DiscordRow,
  DiscordStatus,
  DiscordText,
  Interpolate,
  Mention,
  Spoiler,
  Timestamp,
} from "~/components/mdx/discord";
import {
  chatCopy,
  type DemoProps,
  FlowFrame,
  HintedButton,
  InteractiveDemo,
  MessageEnter,
  Scene,
  StepDots,
  useFlow,
} from "~/components/mdx/flow";
import {
  type BallotAction,
  PollCard,
  PollDetails,
} from "~/components/mdx/poll-card";
import type { Locale } from "~/i18n";
import { localized } from "~/i18n/translate";
import { cn } from "~/utils/cn";

const T = {
  "zh-tw": {
    autoChannels: {
      steps: ["進入大廳", "開語音房", "離開房間"],
      caption: "下一個人進大廳時，機器龍會再開一間語音房",
      entry: "語音大廳",
      member: "阿貓",
      channel: "阿貓的頻道",
      recycling: "阿貓離開了，頻道即將自動刪除……",
    },
    lockChannel: {
      steps: ["上鎖", "沒密碼進不去", "輸入密碼加入"],
      caption: "密碼對了才拿得到進入權限，不用一個個設定成員權限",
      channel: "幹部頻道",
      leader: "團長",
      member: "阿貓",
      locked: "已鎖定 {channel}",
      lockedNote: "只有你和輸入密碼 {password} 的成員能加入",
      post: "貼出按鈕",
      undo: "解除鎖定",
      needs: "{channel} 需要密碼才能加入",
      hint: "按下「輸入密碼」，填好密碼就能加入",
      ask: "輸入密碼",
      denied: "阿貓想加入，但沒有進入權限",
      joined: "已可加入 {channel}",
      joinedNote: "直接點進頻道就能加入",
      goto: "前往頻道",
    },
    roleMenu: {
      label: "試用身分組選單",
      content: "揪團時會標註「遊戲玩家」",
      hint: "再按一次可以移除",
      roles: ["活動通知", "遊戲玩家"],
      added: "已取得 {role}",
      removed: "已移除 {role}",
      undo: "復原",
    },
    giveaway: {
      label: "試玩抽獎",
      steps: ["報名中", "開獎後"],
      creator: "團長",
      title: "Nitro 抽獎",
      channel: "抽獎區",
      rules: "抽出 3 位得獎者 · 抽獎會在 {date} ({time}) 結束",
      date: "10月26日 21:30",
      relative: "7 天後",
      entries: "目前 {count} 人參加",
      join: "參加抽獎",
      joined: "已參加「{title}」",
      joinedNote: "{count} 人參加，{time} 在 {channel} 抽出 3 位",
      already: "你已經參加「{title}」了",
      alreadyNote: "{time} 抽獎，目前 {count} 人參加",
      leave: "退出抽獎",
      left: "已退出「{title}」",
      rejoin: "重新參加",
      winners: ["@阿貓", "@小龍", "@路過的"],
      separator: "、",
      won: "{winners} 抽中了",
      ended: "{count} 人參加，{time} 結束",
      announcement: "恭喜 {winners} 抽中「{title}」",
      announcementNote: "從 {count} 位參加者中抽出，由 {creator} 發起",
    },
    poll: {
      label: "試投一票",
      creator: "阿明",
      empty: "你還沒有投過票",
      mine: "你投給了「{option}」",
      moved: "已改投「{option}」",
      from: "原本投給「{option}」",
      withdrawn: "已收回投給「{option}」的票",
      question: "晚餐吃什麼？",
      endDenied: "只有發起人或有「管理伺服器」權限的人可以結束投票",
      endsIn: "2 小時後",
      options: ["火鍋", "燒肉", "拉麵"],
      voted: "已投給「{option}」",
    },
  },
  "zh-cn": {
    autoChannels: {
      steps: ["进入大厅", "开语音房", "离开房间"],
      caption: "下一个人进大厅时，机器龙会再开一个语音房间",
      entry: "语音大厅",
      member: "阿猫",
      channel: "阿猫的频道",
      recycling: "阿猫离开了，频道即将自动删除……",
    },
    lockChannel: {
      steps: ["上锁", "没密码进不去", "输入密码加入"],
      caption: "密码对了才拿得到进入权限，不用一个个设置成员权限",
      channel: "干部频道",
      leader: "团长",
      member: "阿猫",
      locked: "已锁定 {channel}",
      lockedNote: "只有你和输入密码 {password} 的成员能加入",
      post: "发出按钮",
      undo: "解除锁定",
      needs: "{channel} 需要密码才能加入",
      hint: "按下“输入密码”，填好密码就能加入",
      ask: "输入密码",
      denied: "阿猫想加入，但没有进入权限",
      joined: "已可加入 {channel}",
      joinedNote: "直接点进频道就能加入",
      goto: "前往频道",
    },
    roleMenu: {
      label: "试用身份组菜单",
      content: "组队时会提及“游戏玩家”",
      hint: "再按一次可以移除",
      roles: ["活动通知", "游戏玩家"],
      added: "已获得 {role}",
      removed: "已移除 {role}",
      undo: "撤销",
    },
    giveaway: {
      label: "试玩抽奖",
      steps: ["报名中", "开奖后"],
      creator: "团长",
      title: "Nitro 抽奖",
      channel: "抽奖区",
      rules: "抽出 3 位得奖者 · 抽奖会在 {date} ({time}) 结束",
      date: "10月26日 21:30",
      relative: "7 天后",
      entries: "目前 {count} 人参加",
      join: "参加抽奖",
      joined: "已参加“{title}”",
      joinedNote: "{count} 人参加，{time} 在 {channel} 抽出 3 位",
      already: "你已经参加“{title}”了",
      alreadyNote: "{time} 抽奖，目前 {count} 人参加",
      leave: "退出抽奖",
      left: "已退出“{title}”",
      rejoin: "重新参加",
      winners: ["@阿猫", "@小龙", "@路过的"],
      separator: "、",
      won: "{winners} 抽中了",
      ended: "{count} 人参加，{time} 结束",
      announcement: "恭喜 {winners} 抽中“{title}”",
      announcementNote: "从 {count} 位参加者中抽出，由 {creator} 发起",
    },
    poll: {
      label: "试投一票",
      creator: "阿明",
      empty: "你还没有投过票",
      mine: "你投给了“{option}”",
      moved: "已改投“{option}”",
      from: "原来投给了“{option}”",
      withdrawn: "已收回投给“{option}”的票",
      question: "晚餐吃什么？",
      endDenied: "只有发起人或有“管理服务器”权限的人可以结束投票",
      endsIn: "2 小时后",
      options: ["火锅", "烧肉", "拉面"],
      voted: "已投给“{option}”",
    },
  },
} satisfies Partial<Record<Locale, unknown>>;

function VoiceChannel({
  name,
  locked,
  members = [],
  dimmed,
}: {
  name: string;
  locked?: boolean;
  members?: string[];
  dimmed?: boolean;
}) {
  return (
    <motion.div layout className={cn(dimmed && "opacity-50")}>
      <p className="flex items-center gap-1.5">
        {locked ? (
          <Lock className="size-4 text-discord-muted" />
        ) : (
          <Volume2 className="size-4 text-discord-muted" />
        )}
        {name}
      </p>
      <AnimatePresence initial={false}>
        {members.map((member) => (
          <motion.p
            key={member}
            layout
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="ml-5 mt-0.5 flex items-center gap-1.5 text-discord-muted"
          >
            <span className="flex size-4 items-center justify-center rounded-full bg-discord-avatar text-[9px] font-semibold text-discord-bg">
              {member.slice(0, 1)}
            </span>
            {member}
          </motion.p>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}

export function AutoChannelsDemo({ locale = "zh-tw" }: { locale?: Locale }) {
  const t = localized(T, locale).autoChannels;
  const flow = useFlow(locale, t.steps);
  const { step } = flow;

  return (
    <FlowFrame {...flow} caption={t.caption}>
      <div className="space-y-2">
        <VoiceChannel name={t.entry} members={step === 0 ? [t.member] : []} />
        <AnimatePresence>
          {step > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <VoiceChannel
                name={t.channel}
                members={step === 1 ? [t.member] : []}
                dimmed={step === 2}
              />
            </motion.div>
          )}
        </AnimatePresence>
        {step === 2 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xs text-discord-muted"
          >
            {t.recycling}
          </motion.p>
        )}
      </div>
    </FlowFrame>
  );
}

export function LockChannelDemo({ locale = "zh-tw" }: { locale?: Locale }) {
  const t = localized(T, locale).lockChannel;
  const chat = chatCopy(locale);
  const flow = useFlow(locale, t.steps, 3600);
  const { step } = flow;
  const channel = (
    <Mention>
      <Volume2 className="inline size-4 align-[-3px]" /> {t.channel}
    </Mention>
  );

  return (
    <FlowFrame {...flow} caption={t.caption} minHeightClass="min-h-64">
      <AnimatePresence mode="wait">
        {step === 0 && (
          <Scene id={0}>
            <DiscordMessage
              time={chat.time}
              command={chat.command(t.leader, "lock-channel setup")}
              ephemeral={chat.ephemeral}
            >
              <DiscordStatus
                emoji="check"
                title={<Interpolate text={t.locked} values={{ channel }} />}
                notes={[
                  <Interpolate
                    key="note"
                    text={t.lockedNote}
                    values={{ password: <Spoiler>1234</Spoiler> }}
                  />,
                ]}
              />
              <DiscordRow>
                <HintedButton variant="primary">{t.post}</HintedButton>
                <DiscordButton>{t.undo}</DiscordButton>
              </DiscordRow>
            </DiscordMessage>
          </Scene>
        )}
        {step === 1 && (
          <Scene id={1}>
            <DiscordMessage time={chat.time}>
              <DiscordText>
                <p>
                  <Interpolate text={t.needs} values={{ channel }} />
                </p>
                <small>{t.hint}</small>
              </DiscordText>
              <DiscordRow>
                <HintedButton variant="primary">{t.ask}</HintedButton>
              </DiscordRow>
            </DiscordMessage>
            <div className="mt-4 space-y-2">
              <VoiceChannel name={t.channel} locked members={[t.leader]} />
              <p className="flex items-center gap-1.5 text-[#ffa09b]">
                <X className="size-4" />
                {t.denied}
              </p>
            </div>
          </Scene>
        )}
        {step === 2 && (
          <Scene id={2}>
            <DiscordMessage time={chat.time} ephemeral={chat.ephemeral}>
              <DiscordStatus
                emoji="check"
                title={<Interpolate text={t.joined} values={{ channel }} />}
                notes={[t.joinedNote]}
              />
              <DiscordRow>
                <DiscordButton variant="link">{t.goto}</DiscordButton>
              </DiscordRow>
            </DiscordMessage>
            <div className="mt-4">
              <VoiceChannel
                name={t.channel}
                locked
                members={[t.leader, t.member]}
              />
            </div>
          </Scene>
        )}
      </AnimatePresence>
    </FlowFrame>
  );
}

const ROLE_COLOR = "#f0b232";

function useReceipt<T>() {
  const [receipt, setReceipt] = useState<T | null>(null);
  const source = useRef<HTMLButtonElement | null>(null);

  function show(button: HTMLButtonElement, value: T) {
    source.current = button;
    setReceipt(value);
  }

  function restoreFocus() {
    source.current?.focus({ preventScroll: true });
  }

  function dismiss() {
    setReceipt(null);
    restoreFocus();
  }

  return { receipt, setReceipt, restoreFocus, show, dismiss };
}

export function RoleMenuDemo({ locale = "zh-tw", time }: DemoProps) {
  const t = localized(T, locale).roleMenu;
  const chat = chatCopy(locale, time);
  const [held, setHeld] = useState<string[]>([]);
  const { receipt, show, setReceipt, restoreFocus, dismiss } = useReceipt<{
    role: string;
    undo: boolean;
  }>();

  function toggle(role: string) {
    setHeld((current) =>
      current.includes(role)
        ? current.filter((heldRole) => heldRole !== role)
        : [...current, role],
    );
  }

  return (
    <InteractiveDemo label={t.label}>
      <DiscordMessage time={chat.time}>
        <DiscordContainer accent>
          <DiscordText>
            <p>{t.content}</p>
          </DiscordText>
          <DiscordText>
            <small>{t.hint}</small>
          </DiscordText>
          <DiscordRow>
            {t.roles.map((role) => (
              <DiscordButton
                key={role}
                selected={held.includes(role)}
                onClick={(event) => {
                  toggle(role);
                  show(event.currentTarget, { role, undo: true });
                }}
              >
                {role}
              </DiscordButton>
            ))}
          </DiscordRow>
        </DiscordContainer>
      </DiscordMessage>
      <div aria-live="polite" aria-atomic="true">
        {receipt ? (
          <div className="mt-4">
            <DiscordMessage
              time={chat.time}
              ephemeral={{ ...chat.ephemeral, onDismiss: dismiss }}
            >
              <DiscordStatus
                emoji="check"
                title={
                  <Interpolate
                    text={held.includes(receipt.role) ? t.added : t.removed}
                    values={{
                      role: (
                        <Mention color={ROLE_COLOR}>@{receipt.role}</Mention>
                      ),
                    }}
                  />
                }
              />
              {receipt.undo ? (
                <DiscordRow>
                  <DiscordButton
                    onClick={() => {
                      toggle(receipt.role);
                      setReceipt({ role: receipt.role, undo: false });
                      restoreFocus();
                    }}
                  >
                    {t.undo}
                  </DiscordButton>
                </DiscordRow>
              ) : null}
            </DiscordMessage>
          </div>
        ) : null}
      </div>
    </InteractiveDemo>
  );
}

export function GiveawayFlowDemo({ locale = "zh-tw", time }: DemoProps) {
  const t = localized(T, locale).giveaway;
  const chat = chatCopy(locale, time);
  const [step, setStep] = useState(0);
  const [entered, setEntered] = useState(false);
  const { receipt, setReceipt, show, dismiss } = useReceipt<
    "joined" | "already" | "left"
  >();
  const count = entered ? 49 : 48;
  const relative = <Timestamp>{t.relative}</Timestamp>;
  const channel = <Mention>#{t.channel}</Mention>;
  const winners = t.winners.flatMap((winner, index) => [
    index > 0 ? t.separator : null,
    <Mention key={winner}>{winner}</Mention>,
  ]);

  return (
    <InteractiveDemo label={t.label}>
      <StepDots
        labels={t.steps}
        step={step}
        onPick={(next) => {
          if (next !== step) {
            setReceipt(null);
            setStep(next);
          }
        }}
      />
      <DiscordMessage
        time={chat.time}
        command={chat.command(t.creator, "giveaway create")}
      >
        <DiscordContainer accent>
          <DiscordText>
            <h2>{t.title}</h2>
          </DiscordText>
          {step === 1 ? (
            <>
              <DiscordText>
                <p>
                  <AppEmoji name="party_popper" />{" "}
                  <Interpolate text={t.won} values={{ winners }} />
                </p>
              </DiscordText>
              <DiscordText>
                <small>
                  <Interpolate
                    text={t.ended}
                    values={{
                      count,
                      time: <Timestamp>{t.date}</Timestamp>,
                    }}
                  />
                </small>
              </DiscordText>
            </>
          ) : (
            <>
              <DiscordText>
                <small>
                  <Interpolate
                    text={t.rules}
                    values={{
                      date: <Timestamp>{t.date}</Timestamp>,
                      time: relative,
                    }}
                  />
                </small>
              </DiscordText>
              <DiscordText>
                <small>
                  <Interpolate text={t.entries} values={{ count }} />
                </small>
              </DiscordText>
              <DiscordRow>
                <DiscordButton
                  variant="primary"
                  emoji="party_popper"
                  onClick={(event) => {
                    show(event.currentTarget, entered ? "already" : "joined");
                    setEntered(true);
                  }}
                >
                  {t.join}
                </DiscordButton>
              </DiscordRow>
            </>
          )}
        </DiscordContainer>
      </DiscordMessage>
      <div aria-live="polite" aria-atomic="true">
        {step === 0 && receipt ? (
          <div className="mt-4">
            <DiscordMessage
              time={chat.time}
              ephemeral={{ ...chat.ephemeral, onDismiss: dismiss }}
            >
              <DiscordStatus
                emoji={receipt === "already" ? "info" : "check"}
                title={
                  <Interpolate text={t[receipt]} values={{ title: t.title }} />
                }
                notes={
                  entered
                    ? [
                        <Interpolate
                          key="note"
                          text={
                            receipt === "already" ? t.alreadyNote : t.joinedNote
                          }
                          values={{ count, time: relative, channel }}
                        />,
                      ]
                    : []
                }
              />
              <DiscordRow>
                <DiscordButton
                  variant={entered ? "secondary" : "primary"}
                  onClick={() => {
                    setReceipt(entered ? "left" : "joined");
                    setEntered(!entered);
                  }}
                >
                  {entered ? t.leave : t.rejoin}
                </DiscordButton>
              </DiscordRow>
            </DiscordMessage>
          </div>
        ) : null}
      </div>
      {step === 1 ? (
        <MessageEnter key="announced" className="mt-4">
          <DiscordMessage time={t.date}>
            <DiscordText>
              <p>
                <AppEmoji name="party_popper" />{" "}
                <Interpolate
                  text={t.announcement}
                  values={{ winners, title: t.title }}
                />
              </p>
              <small>
                <Interpolate
                  text={t.announcementNote}
                  values={{ count, creator: <Mention>@{t.creator}</Mention> }}
                />
              </small>
            </DiscordText>
          </DiscordMessage>
        </MessageEnter>
      ) : null}
    </InteractiveDemo>
  );
}

const pollVotes = [14, 8, 3];

export function PollFlowDemo({ locale = "zh-tw", time }: DemoProps) {
  const t = localized(T, locale).poll;
  const chat = chatCopy(locale, time);
  const [choice, setChoice] = useState<number | null>(null);
  const { receipt, setReceipt, show, dismiss } = useReceipt<
    { title: string; note?: string; empty?: boolean } | { details: true }
  >();
  const options = t.options.map((name, index) => ({
    name,
    votes: (pollVotes[index] ?? 0) + Number(index === choice),
  }));
  const selected = choice === null ? undefined : t.options[choice];

  function choose(button: HTMLButtonElement, action: BallotAction) {
    if (action === "details") {
      show(button, { details: true });
      return;
    }
    if (action === "end") {
      show(button, { title: t.endDenied, empty: true });
      return;
    }
    if (action === "mine" || action === "withdraw" || action === choice) {
      if (!selected) {
        show(button, { title: t.empty, empty: true });
        return;
      }

      if (action === "mine") {
        show(button, { title: t.mine.replace("{option}", selected) });
        return;
      }

      setChoice(null);
      show(button, { title: t.withdrawn.replace("{option}", selected) });
      return;
    }

    const next = t.options[action];

    if (!next) {
      return;
    }

    setChoice(action);
    if (selected) {
      show(button, {
        title: t.moved.replace("{option}", next),
        note: t.from.replace("{option}", selected),
      });
    } else {
      setReceipt(null);
    }
  }

  return (
    <InteractiveDemo label={t.label}>
      <DiscordMessage
        time={chat.time}
        command={chat.command(t.creator, "poll create")}
      >
        <PollCard
          locale={locale}
          title={t.question}
          creator={t.creator}
          endsIn={t.endsIn}
          options={options}
          selected={choice}
          onChoose={choose}
        />
      </DiscordMessage>
      <div aria-live="polite" aria-atomic="true">
        {receipt ? (
          <div className="mt-4">
            <DiscordMessage
              time={chat.time}
              ephemeral={{ ...chat.ephemeral, onDismiss: dismiss }}
            >
              {"details" in receipt ? (
                <PollDetails options={options} />
              ) : (
                <DiscordStatus
                  emoji={receipt.empty ? "info" : "check"}
                  title={receipt.title}
                  notes={receipt.note ? [receipt.note] : []}
                />
              )}
            </DiscordMessage>
          </div>
        ) : selected ? (
          <span className="sr-only">
            {t.voted.replace("{option}", selected)}
          </span>
        ) : null}
      </div>
    </InteractiveDemo>
  );
}
