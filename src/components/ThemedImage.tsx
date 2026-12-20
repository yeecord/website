import type { ComponentProps } from "react";
import { cn } from "~/utils/cn";

/** An image drawn in a light-theme and a dark-theme version, swapped with the site theme. */
export function ThemedImage({
  light,
  dark,
  className,
  ...props
}: Omit<ComponentProps<"img">, "src"> & { light: string; dark: string }) {
  return (
    <>
      <img src={light} {...props} className={cn("dark:hidden", className)} />
      <img
        src={dark}
        {...props}
        className={cn("hidden dark:block", className)}
      />
    </>
  );
}
