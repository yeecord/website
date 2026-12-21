"use client";

import { useRef } from "react";
import { AppEmoji } from "~/components/mdx/discord";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";

interface Action {
  label: string;
  emoji: string;
  danger?: boolean;
  disabled?: boolean;
  onPick: (button: HTMLButtonElement) => void;
}

export function DiscordActions({
  label,
  actions,
}: {
  label: string;
  actions: Action[];
}) {
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        ref={trigger}
        className="discord-button min-w-0! cursor-pointer px-2! text-lg! font-bold!"
        aria-label={label}
      >
        <span aria-hidden="true">⋯</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="not-prose w-max max-w-[calc(100vw-1.5rem)] min-w-38 border border-discord-hairline bg-discord-card p-1.5 font-discord text-discord-text shadow-lg motion-reduce:animate-none!"
      >
        {actions.map(({ label, emoji, danger, disabled, onPick }) => (
          <DropdownMenuItem
            key={label}
            disabled={disabled}
            variant={danger ? "destructive" : "default"}
            className="min-h-9 cursor-pointer gap-2 px-2 focus:bg-discord-selected focus:text-discord-strong data-highlighted:bg-discord-selected data-[variant=destructive]:text-discord-danger-text"
            onClick={() => {
              if (trigger.current) {
                onPick(trigger.current);
              }
            }}
          >
            <AppEmoji name={emoji} decorative />
            {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
