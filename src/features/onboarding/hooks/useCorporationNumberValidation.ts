import { useEffect, useRef, useState } from "react";
import {
  OnboardingApiError,
  validateCorporationNumber,
} from "../api/onboardingApi";

type ValidationFeedback = {
  kind: "loading" | "valid" | "error" | "unavailable";
  message: string;
};

type ValidationRequest = {
  number: string;
  controller: AbortController;
  result: Promise<boolean>;
};

export function useCorporationNumberValidation() {
  const request = useRef<ValidationRequest>(null);
  const [feedback, setFeedback] = useState<ValidationFeedback>();

  useEffect(() => () => request.current?.controller.abort(), []);

  function reset() {
    request.current?.controller.abort();
    request.current = null;
    setFeedback(undefined);
  }

  function validate(number: string) {
    if (request.current?.number === number) return request.current.result;

    request.current?.controller.abort();
    const controller = new AbortController();
    setFeedback({ kind: "loading", message: "Checking corporation number…" });

    const result = validateCorporationNumber(number, controller.signal).then(
      () => {
        if (controller.signal.aborted) return false;
        setFeedback({ kind: "valid", message: "Number verified." });
        return true;
      },
      (error: unknown) => {
        if (controller.signal.aborted) return false;
        request.current = null;
        if (
          error instanceof OnboardingApiError &&
          error.kind === "validation"
        ) {
          setFeedback({ kind: "error", message: error.message });
        } else {
          setFeedback({
            kind: "unavailable",
            message:
              "Unable to verify the corporation number. Please try again.",
          });
        }
        return false;
      },
    );
    request.current = { number, controller, result };
    return result;
  }

  return { feedback, reset, validate };
}
