import { parsePhoneNumberFromString } from "libphonenumber-js/max";
import { z } from "zod";
import type { useTranslations } from "next-intl";

type OnboardingTranslator = ReturnType<typeof useTranslations<"onboarding">>;

function nameSchema(requiredMessage: string, tooLongMessage: string) {
  return z.string().trim().min(1, requiredMessage).max(50, tooLongMessage);
}

export function createOnboardingSchema(t: OnboardingTranslator) {
  const phoneSchema = z
    .string()
    .min(1, t("validation.phone.required"))
    .pipe(z.string().regex(/^\+1[0-9]+$/, t("validation.phone.invalidFormat")))
    .transform((value, ctx) => {
      const phone = parsePhoneNumberFromString(value, { extract: false });
      if (
        phone?.country !== "CA" ||
        !phone.isValid() ||
        phone.number !== value
      ) {
        ctx.addIssue({
          code: "custom",
          message: t("validation.phone.invalidCanadianNumber"),
        });
        return z.NEVER;
      }
      return phone.number;
    });

  return z.object({
    firstName: nameSchema(
      t("validation.firstName.required"),
      t("validation.firstName.tooLong"),
    ),
    lastName: nameSchema(
      t("validation.lastName.required"),
      t("validation.lastName.tooLong"),
    ),
    phone: phoneSchema,
    corporationNumber: z
      .string()
      .min(1, t("validation.corporationNumber.required"))
      .pipe(
        z.string().length(9, t("validation.corporationNumber.invalidLength")),
      ),
  });
}
