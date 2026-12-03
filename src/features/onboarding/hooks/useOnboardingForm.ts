import { useMemo, useRef, useState, type FormEventHandler } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { OnboardingApiError, submitProfile } from "../api/onboardingApi";
import type { OnboardingFormValues, ProfileDetails } from "../onboarding.types";
import { createOnboardingSchema } from "../validation/onboardingSchema";
import { useCorporationNumberValidation } from "./useCorporationNumberValidation";

type SubmissionResult = { variant: "success" | "error"; message: string };

function errorFeedback(message?: string) {
  return message ? { kind: "error" as const, message } : undefined;
}

export function useOnboardingForm() {
  const t = useTranslations("onboarding");
  const onboardingSchema = useMemo(() => createOnboardingSchema(t), [t]);
  const form = useForm<OnboardingFormValues, unknown, ProfileDetails>({
    mode: "onBlur",
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      phone: "",
      corporationNumber: "",
    },
  });
  const corporation = useCorporationNumberValidation();
  const submissionInProgress = useRef(false);
  const [result, setResult] = useState<SubmissionResult>();

  const inputs = {
    firstName: form.register("firstName"),
    lastName: form.register("lastName"),
    phone: form.register("phone"),
    corporationNumber: form.register("corporationNumber", {
      onChange: corporation.reset,
      onBlur: () => {
        const number = form.getValues("corporationNumber");
        if (
          onboardingSchema.shape.corporationNumber.safeParse(number).success
        ) {
          void corporation.validate(number);
        }
      },
    }),
  };

  const submit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (submissionInProgress.current) return;
    submissionInProgress.current = true;
    setResult(undefined);

    try {
      await form.handleSubmit(async (profile) => {
        if (!(await corporation.validate(profile.corporationNumber))) {
          form.setFocus("corporationNumber");
          return;
        }

        try {
          await submitProfile(profile);
          setResult({
            variant: "success",
            message: t("submission.success"),
          });
        } catch (error) {
          setResult({
            variant: "error",
            message:
              error instanceof OnboardingApiError && error.kind === "validation"
                ? error.message
                : t("submission.unavailable"),
          });
        }
      })(event);
    } finally {
      submissionInProgress.current = false;
    }
  };

  const { errors, isSubmitting } = form.formState;
  const { feedback } = corporation;
  const corporationUnavailable = feedback?.kind === "unavailable";
  const status = corporationUnavailable
    ? { variant: "error" as const, message: feedback.message }
    : result;
  const corporationFeedback =
    feedback && feedback.kind !== "unavailable"
      ? { kind: feedback.kind, message: feedback.message }
      : undefined;
  const fieldFeedback = {
    firstName: errorFeedback(errors.firstName?.message),
    lastName: errorFeedback(errors.lastName?.message),
    phone: errorFeedback(errors.phone?.message),
    corporationNumber:
      errorFeedback(errors.corporationNumber?.message) ?? corporationFeedback,
  };

  return {
    inputs,
    fieldFeedback,
    isSubmitting,
    submit,
    status,
    clearResult: () => setResult(undefined),
  };
}
