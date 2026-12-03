"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button/Button";
import { FormField } from "@/components/ui/FormField/FormField";
import { StatusMessage } from "@/components/ui/StatusMessage/StatusMessage";
import { useOnboardingForm } from "../../hooks/useOnboardingForm";

const nameFields = [
  { name: "firstName", autoComplete: "given-name" },
  { name: "lastName", autoComplete: "family-name" },
] as const;

const detailFields = [
  { name: "phone", autoComplete: "tel", type: "tel" },
  { name: "corporationNumber" },
] as const;

type Field = (typeof nameFields)[number] | (typeof detailFields)[number];

export function OnboardingForm({
  testId,
  labelledBy,
}: {
  testId: string;
  labelledBy: string;
}) {
  const t = useTranslations("onboarding");
  const { inputs, fieldFeedback, isSubmitting, submit, status, clearResult } =
    useOnboardingForm();

  function renderField({ name, ...field }: Field) {
    return (
      <FormField
        key={name}
        {...field}
        label={t(`fields.${name}`)}
        {...inputs[name]}
        testId={`${testId}.${name}`}
        required
        readOnly={isSubmitting}
        feedback={fieldFeedback[name]}
      />
    );
  }

  return (
    <form
      data-testid={testId}
      aria-labelledby={labelledBy}
      noValidate
      onSubmit={submit}
      onChange={clearResult}
      className="grid gap-field-gap"
    >
      <div className="grid items-start gap-y-field-gap sm:grid-cols-2 sm:gap-x-6">
        {nameFields.map(renderField)}
      </div>
      {detailFields.map(renderField)}
      <Button
        testId={`${testId}.submit`}
        type="submit"
        showArrow
        loading={isSubmitting}
        className="sm:mt-1.5"
      >
        {t("submit")}
      </Button>
      {status && (
        <StatusMessage testId={`${testId}.result`} variant={status.variant}>
          {status.message}
        </StatusMessage>
      )}
    </form>
  );
}
