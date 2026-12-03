"use client";

import { Button } from "@/components/ui/Button/Button";
import { FormField } from "@/components/ui/FormField/FormField";
import { StatusMessage } from "@/components/ui/StatusMessage/StatusMessage";
import { useOnboardingForm } from "../../hooks/useOnboardingForm";

const fields = [
  { name: "firstName", label: "First name", autoComplete: "given-name" },
  { name: "lastName", label: "Last name", autoComplete: "family-name" },
  { name: "phone", label: "Phone number", autoComplete: "tel", type: "tel" },
  { name: "corporationNumber", label: "Corporation number" },
] as const;

export function OnboardingForm({
  testId,
  labelledBy,
}: {
  testId: string;
  labelledBy: string;
}) {
  const { inputs, fieldFeedback, isSubmitting, submit, status, clearResult } =
    useOnboardingForm();

  return (
    <form
      data-testid={testId}
      aria-labelledby={labelledBy}
      noValidate
      onSubmit={submit}
      onChange={clearResult}
      className="grid gap-field-gap"
    >
      {fields.map(({ name, ...field }) => (
        <FormField
          key={name}
          {...field}
          {...inputs[name]}
          testId={`${testId}.${name}`}
          required
          readOnly={isSubmitting}
          feedback={fieldFeedback[name]}
        />
      ))}
      <Button
        testId={`${testId}.submit`}
        type="submit"
        showArrow
        loading={isSubmitting}
      >
        Submit
      </Button>
      {status && (
        <StatusMessage testId={`${testId}.result`} variant={status.variant}>
          {status.message}
        </StatusMessage>
      )}
    </form>
  );
}
