import type { z } from "zod";
import type { onboardingSchema } from "./validation/onboardingSchema";

export type OnboardingFormValues = z.input<typeof onboardingSchema>;
export type ProfileDetails = z.output<typeof onboardingSchema>;
