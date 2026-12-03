import type { z } from "zod";
import type { createOnboardingSchema } from "./validation/onboardingSchema";

export type OnboardingFormValues = z.input<
  ReturnType<typeof createOnboardingSchema>
>;
export type ProfileDetails = z.output<
  ReturnType<typeof createOnboardingSchema>
>;
