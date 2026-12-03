import { parsePhoneNumberFromString } from "libphonenumber-js/max";
import { z } from "zod";

function nameSchema(label: string) {
  return z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .max(50, `${label} must be 50 characters or fewer.`);
}

const phoneSchema = z
  .string()
  .min(1, "Phone number is required.")
  .pipe(z.string().regex(/^\+1[0-9]+$/, "Use +1 followed by digits only."))
  .transform((value, ctx) => {
    const phone = parsePhoneNumberFromString(value, { extract: false });
    if (phone?.country !== "CA" || !phone.isValid() || phone.number !== value) {
      ctx.addIssue({
        code: "custom",
        message: "Enter a valid Canadian phone number.",
      });
      return z.NEVER;
    }
    return phone.number;
  });

export const onboardingSchema = z.object({
  firstName: nameSchema("First name"),
  lastName: nameSchema("Last name"),
  phone: phoneSchema,
  corporationNumber: z
    .string()
    .min(1, "Corporation number is required.")
    .pipe(
      z
        .string()
        .length(9, "Corporation number must be exactly nine characters."),
    ),
});
