import { useId, type ComponentPropsWithRef } from "react";
import clsx from "clsx";
import { Input } from "../Input/Input";

type FieldFeedback = {
  kind: "error" | "loading" | "valid";
  message: string;
};

type FormFieldProps = ComponentPropsWithRef<"input"> & {
  testId: string;
  label: string;
  description?: string;
  feedback?: FieldFeedback;
};

export function FormField({
  testId,
  label,
  description,
  feedback,
  id,
  "aria-describedby": describedBy,
  ...inputProps
}: FormFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = `${inputId}-description`;
  const feedbackId = `${inputId}-feedback`;
  const isInvalid = feedback?.kind === "error";

  return (
    <div data-testid={testId} className="grid min-w-0 gap-1">
      <label
        data-testid={`${testId}.label`}
        htmlFor={inputId}
        className="text-sm font-semibold"
      >
        {label}
      </label>
      <Input
        {...inputProps}
        testId={`${testId}.input`}
        id={inputId}
        valid={feedback?.kind === "valid"}
        aria-invalid={isInvalid || inputProps["aria-invalid"]}
        aria-busy={feedback?.kind === "loading" || inputProps["aria-busy"]}
        aria-describedby={
          clsx(
            describedBy,
            description && descriptionId,
            feedback && feedbackId,
          ) || undefined
        }
      />
      {description && (
        <p id={descriptionId} className="text-sm text-muted">
          {description}
        </p>
      )}
      {feedback && (
        <p
          id={feedbackId}
          data-testid={`${testId}.${isInvalid ? "errorMessage" : "statusMessage"}`}
          role={isInvalid ? "alert" : "status"}
          className={clsx("mt-0.5 text-sm wrap-anywhere", {
            "text-error": isInvalid,
            "text-success": feedback.kind === "valid",
            "text-muted": feedback.kind === "loading",
          })}
        >
          {feedback.message}
        </p>
      )}
    </div>
  );
}
