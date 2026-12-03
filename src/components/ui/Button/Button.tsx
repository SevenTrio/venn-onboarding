import clsx from "clsx";
import type { ComponentPropsWithRef } from "react";

type ButtonProps = ComponentPropsWithRef<"button"> & {
  testId: string;
  showArrow?: boolean;
  loading?: boolean;
};

export function Button({
  testId,
  showArrow,
  children,
  className,
  type = "button",
  loading,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      data-testid={testId}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || props["aria-busy"]}
      className={clsx(
        "inline-flex min-h-control w-full items-center justify-center gap-2.5 rounded-control bg-black px-4 py-2 font-semibold text-white",
        "enabled:cursor-pointer enabled:hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:bg-muted",
        className,
      )}
    >
      {children}
      {loading ? (
        <span
          aria-hidden="true"
          className="size-4 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin"
        />
      ) : (
        showArrow && (
          <span
            aria-hidden="true"
            className="inline-flex size-4 items-center justify-center text-xl leading-none"
          >
            →
          </span>
        )
      )}
    </button>
  );
}
