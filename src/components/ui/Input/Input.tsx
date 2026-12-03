import clsx from "clsx";
import type { ComponentPropsWithRef } from "react";

type InputProps = ComponentPropsWithRef<"input"> & {
  testId: string;
  valid?: boolean;
};

export function Input({ testId, valid, className, ...props }: InputProps) {
  return (
    <input
      {...props}
      data-testid={testId}
      className={clsx(
        "h-control w-full min-w-0 rounded-control border bg-surface px-4 text-ink",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        "aria-busy:cursor-progress aria-busy:border-dashed disabled:cursor-not-allowed disabled:opacity-60",
        valid ? "border-success" : "border-control-border",
        "aria-invalid:border-control-border",
        className,
      )}
    />
  );
}
