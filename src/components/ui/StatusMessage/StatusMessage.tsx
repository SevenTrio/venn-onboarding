import clsx from "clsx";
import type { ReactNode } from "react";

type StatusMessageProps = {
  testId: string;
  variant: "success" | "error" | "info";
  children: ReactNode;
};

export function StatusMessage({
  testId,
  variant,
  children,
}: StatusMessageProps) {
  return (
    <p
      data-testid={testId}
      role={variant === "error" ? "alert" : "status"}
      className={clsx("text-sm wrap-anywhere", {
        "text-success": variant === "success",
        "text-error": variant === "error",
        "text-muted": variant === "info",
      })}
    >
      {children}
    </p>
  );
}
