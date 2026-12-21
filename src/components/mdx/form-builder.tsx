"use client";

import { useState } from "react";
import {
  AppEmoji,
  DiscordButton,
  DiscordSection,
  DiscordSelect,
  DiscordContainer,
  DiscordMessage,
  DiscordRow,
  DiscordStatus,
  DiscordText,
  Interpolate,
  Mention,
} from "~/components/mdx/discord";
import {
  DiscordLabel,
  DiscordCheckbox,
  DiscordModal,
  DiscordTextFields,
} from "~/components/mdx/discord-modal";
import { chatCopy, type DemoProps, FlowFrame } from "~/components/mdx/flow";
import { DiscordActions } from "~/components/mdx/discord-actions";
import { formCopy } from "~/components/mdx/form-copy";
import { localized } from "~/i18n/translate";

type BuilderCopy = (typeof formCopy)["zh-tw"]["builder"];
type Question = {
  name: string;
  kind: string;
  required: boolean;
  options: string;
};
type Panel =
  | "manage"
  | "dismissed"
  | "settings"
  | "publish"
  | "adjust"
  | "remove"
  | "delete"
  | "deleted"
  | "bans"
  | "editor"
  | "resume";

const questionLimit = 5;

function shortOptions(value: string) {
  const list = value.replace(/、([^、]+)$/, "或$1");
  const chars = Array.from(list);

  return chars.length > 60 ? chars.slice(0, 59).join("") + "…" : list;
}

function QuestionEditor({
  question,
  copy: t,
  submit,
  cancel,
  title,
  onSubmit,
  onCancel,
}: {
  question: Question;
  copy: BuilderCopy;
  submit: string;
  cancel: string;
  title: string;
  onCancel: () => void;
  onSubmit: (saved: Question) => void;
}) {
  const [draft, setDraft] = useState(question);
  const choices = [
    ...new Set(
      draft.options
        .split(/[,、\n]/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
  const tooLong = choices.some((item) => Array.from(item).length > 100);
  const valid = choices.length >= 2 && choices.length <= 25 && !tooLong;
  const single = draft.kind === t.single;

  return (
    <DiscordModal
      title={title}
      warning={t.demo}
      cancel={cancel}
      submit={submit}
      className="mx-auto"
      onCancel={onCancel}
      submitDisabled={!draft.name.trim() || (single && !valid)}
      onSubmit={() =>
        onSubmit({
          ...draft,
          name: draft.name.trim(),
          options: single ? choices.join("、") : "",
        })
      }
    >
      <DiscordTextFields
        fields={[{ label: t.name, required: true, value: draft.name }]}
        edit={{
          maxLength: 45,
          onChange: (_, name) => setDraft({ ...draft, name }),
        }}
      />
      <DiscordLabel label={t.kind} required>
        <DiscordSelect
          placeholder={t.kind}
          block
          value={[draft.kind]}
          options={[t.short, t.paragraph, t.single].map((label) => ({
            label,
            value: label,
          }))}
          onChange={([kind]) => {
            if (kind) {
              setDraft({ ...draft, kind });
            }
          }}
        />
      </DiscordLabel>
      {single ? (
        <DiscordTextFields
          fields={[
            {
              label: t.options,
              description: tooLong ? t.longOption : t.hint,
              required: true,
              value: draft.options,
            },
          ]}
          edit={{
            maxLength: 2000,
            onChange: (_, options) => setDraft({ ...draft, options }),
          }}
        />
      ) : null}
      <DiscordCheckbox
        label={t.required}
        value="required"
        checked={draft.required}
        onChange={(required) => setDraft({ ...draft, required })}
      />
    </DiscordModal>
  );
}

export function FormBuilderDemo({ locale = "zh-tw", time }: DemoProps) {
  const { builder: t, flow } = localized(formCopy, locale);
  const chat = chatCopy(locale, time);
  const [panel, setPanel] = useState<Panel>("manage");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selected, select] = useState(0);
  const [published, setPublished] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [settings, setSettings] = useState({
    title: flow.modalTitle,
    notify: true,
  });
  const [draft, setDraft] = useState(settings);
  const sample = flow.answers.map(({ question }, i) => ({
    name: question,
    kind: i === 0 ? t.short : t.paragraph,
    required: true,
    options: "",
  }));
  const presets = [
    ...sample,
    { name: t.extra, kind: t.single, required: false, options: t.modes },
  ];
  const empty = questions.length === 0;
  const room = questionLimit - questions.length;
  const current = questions[selected];
  const step = published ? 2 : empty ? 0 : 1;
  const close = () => setPanel("manage");

  function navigate(index: number) {
    close();
    if (index === 0 || panel === "deleted") {
      setEnabled(true);
      setSettings({ title: flow.modalTitle, notify: true });
    }
    setQuestions(
      index === 0 ? [] : empty || panel === "deleted" ? sample : questions,
    );
    setPublished(index === 2);
  }

  function publish() {
    setEnabled(true);
    setPublished(true);
    close();
  }

  function choose(mode: "adjust" | "remove" | "editor") {
    select(mode === "editor" ? questions.length : 0);
    setPanel(mode);
  }

  function move(offset: number) {
    const next = selected + offset;

    if (current && next >= 0 && next < questions.length) {
      const reordered = questions.slice();
      reordered.splice(selected, 1);
      reordered.splice(next, 0, current);
      setQuestions(reordered);
      select(next);
    }
  }

  function save(question: Question) {
    const list = questions.slice();

    list[selected] = question;
    setQuestions(list);
    close();
  }

  const channel = <Mention>#{flow.channel}</Mention>;
  const role = <Mention color="#3ba55c">{flow.staff}</Mention>;
  const menu = (
    <DiscordActions
      label={t.menu}
      actions={[
        {
          label: t.settings,
          emoji: "wrench",
          onPick: () => {
            setDraft(settings);
            setPanel("settings");
          },
        },
        {
          label: t.remove,
          emoji: "trash",
          disabled: empty,
          onPick: () => choose("remove"),
        },
        {
          label: enabled ? t.disable : t.enable,
          emoji: enabled ? "pause" : "check",
          onPick: () => setEnabled(!enabled),
        },
        { label: t.bans, emoji: "ban", onPick: () => setPanel("bans") },
        {
          label: t.deleteForm,
          emoji: "trash",
          danger: true,
          onPick: () => setPanel("delete"),
        },
      ]}
    />
  );
  const back = <DiscordButton onClick={close}>{t.back}</DiscordButton>;

  function content() {
    switch (panel) {
      case "publish":
        return (
          <>
            <DiscordText>
              <strong>{t.publishTo}</strong>
            </DiscordText>
            <DiscordSelect
              kind="channel"
              placeholder={t.channel}
              block
              options={[{ label: "#" + flow.channel, value: "reports" }]}
              onChange={() => {
                if (enabled) {
                  publish();
                } else {
                  setPanel("resume");
                }
              }}
            />
            <DiscordRow>{back}</DiscordRow>
          </>
        );
      case "resume":
        return (
          <>
            <DiscordText>
              <strong>{t.disabled}</strong> · {channel}
            </DiscordText>
            <DiscordRow>
              {back}
              <DiscordButton variant="primary" onClick={publish}>
                {t.enablePublish}
              </DiscordButton>
            </DiscordRow>
          </>
        );
      case "bans":
        return (
          <>
            <DiscordStatus emoji="info" title={t.nobody} />
            <DiscordRow>{back}</DiscordRow>
          </>
        );
      case "delete":
        return (
          <>
            <DiscordText>
              <strong>
                <Interpolate
                  text={t.confirm}
                  values={{ title: settings.title }}
                />
              </strong>
            </DiscordText>
            <DiscordRow>
              <DiscordButton onClick={close}>{flow.cancel}</DiscordButton>
              <DiscordButton
                variant="danger"
                onClick={() => setPanel("deleted")}
              >
                {t.removeNow}
              </DiscordButton>
            </DiscordRow>
          </>
        );
      case "deleted":
        return (
          <>
            <DiscordStatus
              emoji="check"
              title={
                <Interpolate
                  text={t.deleted}
                  values={{ title: settings.title }}
                />
              }
            />
            <DiscordRow>
              <DiscordButton onClick={() => navigate(0)}>
                {flow.restart}
              </DiscordButton>
            </DiscordRow>
          </>
        );
      case "remove":
      case "adjust":
        return (
          <>
            <DiscordSelect
              block
              placeholder={t.choose}
              options={questions.map(({ name }, i) => ({
                label: i + 1 + ". " + name,
                value: String(i),
              }))}
              value={[String(selected)]}
              onChange={([value]) => {
                if (value !== undefined) {
                  select(Number(value));
                }
              }}
            />
            <DiscordRow>
              {panel === "remove" ? (
                <DiscordButton
                  variant="danger"
                  onClick={() => {
                    setQuestions(questions.filter((_, i) => i !== selected));
                    close();
                  }}
                >
                  {t.removeNow}
                </DiscordButton>
              ) : (
                <>
                  <DiscordButton
                    variant="primary"
                    onClick={() => setPanel("editor")}
                  >
                    {t.edit}
                  </DiscordButton>
                  <DiscordButton
                    disabled={selected === 0}
                    onClick={() => move(-1)}
                  >
                    {t.earlier}
                  </DiscordButton>
                  <DiscordButton
                    disabled={selected === questions.length - 1}
                    onClick={() => move(1)}
                  >
                    {t.later}
                  </DiscordButton>
                </>
              )}
              {back}
            </DiscordRow>
          </>
        );
      default:
        return (
          <>
            <DiscordSection accessory={menu}>
              <DiscordText>
                <h2 className="wrap-anywhere">
                  <AppEmoji name="clipboard" decorative /> {settings.title}
                </h2>
                <small>
                  {!enabled ? (
                    t.disabled
                  ) : published ? (
                    <Interpolate text={t.published} values={{ channel }} />
                  ) : (
                    t.unpublished
                  )}
                  {settings.notify ? (
                    <>
                      {" "}
                      ·{" "}
                      <Interpolate text={t.notified} values={{ roles: role }} />
                    </>
                  ) : null}
                </small>
              </DiscordText>
            </DiscordSection>
            {!settings.notify ? (
              <DiscordStatus emoji="warning" title={t.silent} />
            ) : null}
            <DiscordText>
              {empty ? (
                <p>{t.empty}</p>
              ) : (
                <>
                  {questions.map(({ name, kind, required, options }, i) => (
                    <p className="wrap-anywhere" key={i}>
                      {i + 1}. {name}（{kind}
                      {options ? " " + shortOptions(options) : ""}
                      {required ? "，" + t.required : ""}）
                    </p>
                  ))}
                  {room > 0 ? (
                    <small>
                      <Interpolate
                        text={t.room}
                        values={{ count: String(room) }}
                      />
                    </small>
                  ) : null}
                </>
              )}
            </DiscordText>
            <DiscordRow>
              <DiscordButton
                variant={!published && !empty ? "primary" : "secondary"}
                onClick={() => setPanel("publish")}
              >
                {t.publish}
              </DiscordButton>
              {room > 0 ? (
                <DiscordButton
                  variant={empty ? "primary" : "secondary"}
                  onClick={() => choose("editor")}
                >
                  {t.add}
                </DiscordButton>
              ) : null}
              {!empty ? (
                <DiscordButton onClick={() => choose("adjust")}>
                  {t.adjust}
                </DiscordButton>
              ) : null}
            </DiscordRow>
          </>
        );
    }
  }

  const next = presets.find(
    (item) => !questions.some((question) => question.name === item.name),
  ) ?? { name: "", kind: t.short, required: true, options: "" };
  const caption =
    panel === "manage" && !published && empty ? t.caption : undefined;

  return (
    <FlowFrame
      label={t.label}
      view={panel}
      labels={t.steps}
      step={step}
      onPick={navigate}
      caption={caption}
      minHeightClass=""
    >
      {panel === "dismissed" ? (
        <DiscordButton variant="primary" onClick={close}>
          {t.reopen}
        </DiscordButton>
      ) : panel === "editor" ? (
        <QuestionEditor
          question={current ?? next}
          copy={t}
          cancel={flow.cancel}
          submit={flow.submit}
          title={current ? t.editTitle : t.add}
          onCancel={close}
          onSubmit={save}
        />
      ) : panel === "settings" ? (
        <DiscordModal
          title={t.editForm}
          warning={t.demo}
          cancel={flow.cancel}
          submit={flow.submit}
          className="mx-auto"
          onCancel={close}
          submitDisabled={!draft.title.trim()}
          onSubmit={() => {
            setSettings({ ...draft, title: draft.title.trim() });
            close();
          }}
        >
          <DiscordTextFields
            fields={[{ label: t.title, value: draft.title, required: true }]}
            edit={{
              maxLength: 45,
              onChange: (_, title) => setDraft({ ...draft, title }),
            }}
          />
          <DiscordLabel label={t.notify}>
            <DiscordSelect
              kind="role"
              placeholder={t.notify}
              block
              options={[{ label: flow.staff, value: "staff" }]}
              max={5}
              value={draft.notify ? ["staff"] : []}
              onChange={(values) =>
                setDraft({ ...draft, notify: values.includes("staff") })
              }
            />
          </DiscordLabel>
        </DiscordModal>
      ) : (
        <DiscordMessage
          time={chat.time}
          ephemeral={{
            ...chat.ephemeral,
            onDismiss: () => {
              if (panel === "deleted") {
                navigate(0);
              } else {
                setPanel("dismissed");
              }
            },
          }}
        >
          <DiscordContainer accent className="w-[24rem] max-w-full p-3">
            {content()}
          </DiscordContainer>
        </DiscordMessage>
      )}
    </FlowFrame>
  );
}
