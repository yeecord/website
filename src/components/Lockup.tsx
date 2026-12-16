import { ThemedImage } from "~/components/ThemedImage";
import { cn } from "~/utils/cn";

/** The mascot and the wordmark drawn as one, in white text on the dark theme. */
export function Lockup({ className }: { className?: string }) {
  return (
    <ThemedImage
      light="/brand/yeecord/lockup.svg"
      dark="/brand/yeecord/lockup-white.svg"
      alt="Yeecord"
      width={93}
      height={22}
      className={cn("h-5.5 w-auto", className)}
    />
  );
}
