"use client";

import { useState } from "react";
import { Hash, Lock } from "lucide-react";
import {
  AppEmoji,
  DiscordButton,
  DiscordSection,
  DiscordContainer,
  DiscordMessage,
  DiscordRow,
  DiscordSeparator,
  DiscordStatus,
  DiscordText,
  Interpolate,
  Mention,
} from "~/components/mdx/discord";
import {
  DiscordLabel,
  DiscordModal,
  DiscordRadioGroup,
  DiscordTextFields,
} from "~/components/mdx/discord-modal";
import { chatCopy, type DemoProps, FlowFrame } from "~/components/mdx/flow";
import { DiscordActions } from "~/components/mdx/discord-actions";
import { formCopy } from "~/components/mdx/form-copy";
import { localized } from "~/i18n/translate";

function Answer({ question, answer }: { question: string; answer: string }) {
  if (Array.from(answer).length > 80 || answer.split("\n").length > 2) {
    return (
      <details className="min-w-0 rounded-lg border border-discord-hairline bg-discord-embed px-3 py-2">
        <summary className="cursor-pointer font-semibold focus-visible:outline-2">
          {question}
        </summary>
        <p className="pt-2 whitespace-pre-wrap wrap-anywhere">{answer}</p>
      </details>
    );
  }

  return (
    <DiscordText>
      <p className="whitespace-pre-wrap wrap-anywhere">
        <strong>{question}</strong>
        {Array.from(question + answer).length > 16 || answer.includes("\n") ? (
          <br />
        ) : (
          "　"
        )}
        {answer}
      </p>
    </DiscordText>
  );
}

export function FormFlowDemo({ locale = "zh-tw", time }: DemoProps) {
  const t = localized(formCopy, locale).flow;
  const chat = chatCopy(locale, time);
  const [step, pick] = useState(0);
  const [answers, setAnswers] = useState(t.answers);
  const [claimed, setClaimed] = useState(false);
  const [status, setStatus] = useState<"open" | "review" | "closed">("open");
  const [result, setResult] = useState<string>();
  const [note, setNote] = useState("");
  const [denied, setDenied] = useState(false);
  const reviewer = <Mention>{t.reviewer}</Mention>;
  const ready = answers.every(({ answer }) => answer.trim().length > 0);

  function navigate(index: number) {
    setDenied(false);
    setClaimed(false);
    setStatus("open");
    setNote("");
    setResult(undefined);
    if (index === 0 || !ready) {
      setAnswers(t.answers);
    }
    pick(index);
  }

  function transcript() {
    const lines = answers.map(
      ({ question, answer }) => question + "\n" + answer,
    );
    const url = URL.createObjectURL(
      new Blob([lines.join("\n\n")], { type: "text/markdown;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = t.modalTitle + "-0042.md";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  return (
    <FlowFrame
      labels={t.steps}
      step={step}
      onPick={navigate}
      label={t.label}
      view={step + "-" + status}
      caption={step === 1 || status === "review" ? undefined : t.caption}
      minHeightClass=""
    >
      {step === 0 ? (
        <>
          <p className="mb-3 flex items-center gap-1 text-discord-muted">
            <Hash className="size-4" aria-hidden="true" />
            {t.channel}
          </p>
          <DiscordMessage time={chat.time}>
            <DiscordContainer accent className="w-[24rem] max-w-full p-3">
              <DiscordSection
                accessory={
                  <DiscordButton
                    variant="primary"
                    className="min-w-0! px-1.5!"
                    onClick={() => navigate(1)}
                  >
                    {t.cta}
                  </DiscordButton>
                }
              >
                <DiscordText>
                  <strong>
                    <AppEmoji name="clipboard" decorative /> {t.modalTitle}
                  </strong>
                </DiscordText>
              </DiscordSection>
              <DiscordText>
                <p>{t.panelNote}</p>
              </DiscordText>
            </DiscordContainer>
          </DiscordMessage>
        </>
      ) : step === 1 ? (
        <DiscordModal
          title={t.modalTitle}
          warning={t.caption}
          cancel={t.cancel}
          submit={t.submit}
          className="mx-auto"
          onCancel={() => navigate(0)}
          onSubmit={() => navigate(2)}
          submitDisabled={!ready}
        >
          <DiscordTextFields
            fields={answers.map(({ question, answer }, index) => ({
              label: question,
              value: answer,
              paragraph: index > 0,
              required: true,
            }))}
            edit={{
              maxLength: 1000,
              onChange: (i, answer) =>
                setAnswers((current) =>
                  current.map((q, index) =>
                    i === index ? { ...q, answer } : q,
                  ),
                ),
            }}
          />
        </DiscordModal>
      ) : status === "review" ? (
        <DiscordModal
          title={t.finish}
          warning={t.caption}
          cancel={t.cancel}
          submit={t.submit}
          onCancel={() => setStatus("open")}
          onSubmit={() => setStatus("closed")}
          submitDisabled={!result}
          className="mx-auto"
        >
          <DiscordLabel label={t.result} required>
            <DiscordRadioGroup
              options={[
                { label: t.pass, value: "yes" },
                { label: t.reject, value: "no" },
              ]}
              value={result}
              onChange={setResult}
            />
          </DiscordLabel>
          <DiscordTextFields
            fields={[{ label: t.reason, paragraph: true, value: note }]}
            edit={{ maxLength: 1000, onChange: (_, value) => setNote(value) }}
          />
        </DiscordModal>
      ) : (
        <>
          <p className="mb-3 flex items-center gap-1 text-discord-muted">
            <Lock className="size-4" aria-hidden="true" />
            {t.thread}
            <span className="ml-1 rounded bg-discord-input px-1.5 py-px text-[10px]">
              {t.threadTag}
            </span>
          </p>
          <DiscordMessage time={chat.time}>
            <DiscordContainer accent className="w-[24rem] max-w-full p-3">
              <DiscordText>
                <h2>
                  <AppEmoji name="clipboard" decorative /> {t.modalTitle} #0042
                </h2>
                <small>
                  <Mention>{t.member}</Mention> <Mention>{t.staff}</Mention>
                </small>
              </DiscordText>
              {answers.map((answer) => (
                <Answer key={answer.question} {...answer} />
              ))}
              <DiscordSeparator divider={false} />
              {status === "closed" ? (
                <>
                  <DiscordStatus
                    emoji={result === "yes" ? "check" : "cross"}
                    title={
                      <Interpolate
                        text={result === "yes" ? t.accepted : t.rejected}
                        values={{ name: reviewer }}
                      />
                    }
                  />
                  {note.trim() ? (
                    <Answer question={t.note} answer={note} />
                  ) : null}
                </>
              ) : (
                <>
                  {claimed ? (
                    <DiscordText>
                      <small>
                        <Interpolate
                          text={t.assigned}
                          values={{ name: reviewer }}
                        />
                      </small>
                    </DiscordText>
                  ) : null}
                  <DiscordRow>
                    <DiscordButton
                      className="min-w-0! px-1.5!"
                      variant={claimed ? "secondary" : "primary"}
                      onClick={() => setClaimed(!claimed)}
                    >
                      {claimed ? t.unclaim : t.claim}
                    </DiscordButton>
                    <DiscordButton
                      className="min-w-0! px-1.5!"
                      variant={claimed ? "primary" : "secondary"}
                      onClick={() => {
                        setDenied(false);
                        setStatus("review");
                      }}
                    >
                      {t.close}
                    </DiscordButton>
                    <DiscordActions
                      label={t.actions}
                      actions={[
                        {
                          label: t.transcript,
                          emoji: "document",
                          onPick: transcript,
                        },
                        {
                          label: t.ban,
                          emoji: "ban",
                          danger: true,
                          onPick: () => setDenied(true),
                        },
                      ]}
                    />
                  </DiscordRow>
                </>
              )}
            </DiscordContainer>
          </DiscordMessage>
          {denied ? (
            <DiscordMessage
              time={chat.time}
              ephemeral={{
                ...chat.ephemeral,
                onDismiss: () => setDenied(false),
              }}
            >
              <DiscordStatus emoji="info" title={t.forbidden} />
            </DiscordMessage>
          ) : null}
          {status === "closed" ? (
            <button
              className="mt-3 cursor-pointer text-sm text-discord-link hover:underline"
              type="button"
              onClick={() => navigate(0)}
            >
              {t.restart}
            </button>
          ) : null}
        </>
      )}
    </FlowFrame>
  );
}
